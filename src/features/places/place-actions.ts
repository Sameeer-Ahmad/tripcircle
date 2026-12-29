"use server";

import { after } from "next/server";
import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { addMissingPhotos } from "@/features/places/add-missing-photos";
import {
  maxPlacesPerTrip,
  placeChangesSchema,
  placeSchema,
  spotSchema,
  type PlaceChanges,
  type PlaceDetails,
} from "@/features/places/place-schema";
import { getNextPosition } from "@/features/plan/extra-days";
import { changeTrip } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import { moveInOrder, type PlaceMove } from "@/lib/place-order";
import { getDayName } from "@/lib/trip-days";

const placeIsGone = "This place was already deleted.";
const dayIsGone = "That day isn't in the trip any more.";

const placeIdSchema = z.uuid();

const moveSchema = z.object({
  placeId: placeIdSchema,
  dayNumber: z.int().min(0),
  index: z.int().min(0),
});

export async function addPlace(tripId: string, details: PlaceDetails) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const place = placeSchema.safeParse(details);
  if (!place.success) return place.error.issues[0].message;

  const { name, dayNumber } = place.data;
  const addedBy = await getUserId();

  const problem = await changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber > dayCount) return { problem: dayIsGone };
    const placeCount = await tx.place.count({ where: { tripId } });
    if (placeCount >= maxPlacesPerTrip)
      return { problem: `A trip can have up to ${maxPlacesPerTrip} places.` };

    const position = await getNextPosition(tx, tripId, dayNumber);
    await tx.place.create({
      data: { ...place.data, tripId, position, addedBy },
    });
    return { news: `added ${name} to ${getDayName(dayNumber)}` };
  });

  if (!problem) after(() => addMissingPhotos(tripId));
  return problem;
}

export async function updatePlace(
  tripId: string,
  placeId: string,
  changes: PlaceChanges,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const place = placeChangesSchema.safeParse(changes);
  if (!place.success) return place.error.issues[0].message;

  const { name, dayNumber } = place.data;
  const id = placeIdSchema.parse(placeId);

  return changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber > dayCount) return { problem: dayIsGone };
    const oldPlace = await tx.place.findFirst({ where: { id, tripId } });
    if (!oldPlace) return { problem: placeIsGone };

    const position =
      oldPlace.dayNumber === dayNumber
        ? oldPlace.position
        : await getNextPosition(tx, tripId, dayNumber);
    await tx.place.update({ where: { id }, data: { ...place.data, position } });
    return { news: `changed ${name}` };
  });
}

export async function movePlace(tripId: string, newMove: PlaceMove) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const { placeId, dayNumber, index } = moveSchema.parse(newMove);

  return changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber > dayCount) return { problem: dayIsGone };
    const place = await tx.place.findFirst({ where: { id: placeId, tripId } });
    if (!place) return { problem: placeIsGone };

    const dayPlaces = await tx.place.findMany({
      where: { tripId, dayNumber },
      orderBy: { position: "asc" },
    });
    const dayPlaceIds = dayPlaces.map(({ id }) => id);
    const newOrder = moveInOrder(dayPlaceIds, placeId, index);
    for (const [position, id] of newOrder.entries())
      await tx.place.update({ where: { id }, data: { dayNumber, position } });

    const dayName = getDayName(dayNumber);
    if (place.dayNumber === dayNumber)
      return { news: `changed the order of ${dayName}` };
    return { news: `moved ${place.name} to ${dayName}` };
  });
}

export async function movePin(
  tripId: string,
  placeId: string,
  newSpot: { latitude: number; longitude: number },
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const id = placeIdSchema.parse(placeId);
  const spot = spotSchema.parse(newSpot);

  return changeTrip(tripId, async (tx) => {
    const place = await tx.place.findFirst({ where: { id, tripId } });
    if (!place) return { problem: placeIsGone };

    await tx.place.update({ where: { id }, data: spot });
    return { news: `moved the pin of ${place.name}` };
  });
}

export async function deletePlace(tripId: string, placeId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const id = placeIdSchema.parse(placeId);

  return changeTrip(tripId, async (tx) => {
    const place = await tx.place.findFirst({ where: { id, tripId } });
    if (!place) return { problem: placeIsGone };

    await tx.place.delete({ where: { id } });
    return { news: `deleted ${place.name}` };
  });
}
