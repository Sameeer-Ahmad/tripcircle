"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { countSearch } from "@/features/places/search-limit";
import { changeTrip } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import type { Place } from "@/generated/prisma/client";
import { findBestOrder } from "@/lib/best-order";
import { db } from "@/lib/db";
import { getDriveTimes, guessDriveTimes } from "@/lib/drive-times";
import { maxPlacesToSort, staysInPlace } from "@/lib/place-order";
import type { Point } from "@/lib/route-line";
import { getDayName } from "@/lib/trip-days";

const idsSchema = z.array(z.uuid());

function describePlaces(places: Place[]) {
  return JSON.stringify(
    places.map(({ id, time, latitude, longitude }) => [
      id,
      time,
      latitude,
      longitude,
    ]),
  );
}

function saveOrder(
  tripId: string,
  dayNumber: number,
  ids: string[],
  isSameDay: (places: Place[]) => boolean,
) {
  return changeTrip(tripId, async (tx) => {
    const places = await tx.place.findMany({
      where: { tripId, dayNumber },
      orderBy: { position: "asc" },
    });
    if (!isSameDay(places))
      return { problem: "This day has just changed. Please try again." };

    for (const [position, id] of ids.entries())
      await tx.place.update({ where: { id }, data: { position } });
    return { news: `changed the order of ${getDayName(dayNumber)}` };
  });
}

export async function orderDay(
  tripId: string,
  dayNumber: number,
  newOrder: string[],
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  const ids = idsSchema.parse(newOrder);
  return saveOrder(
    tripId,
    dayNumber,
    ids,
    (places) =>
      places.length === ids.length &&
      places.every(({ id }) => ids.includes(id)),
  );
}

export async function sortDay(tripId: string, dayNumber: number) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  const places = await db.place.findMany({
    where: { tripId, dayNumber },
    orderBy: { position: "asc" },
  });
  if (places.length > maxPlacesToSort)
    return `This works with up to ${maxPlacesToSort} places a day.`;

  const stops = places.map(({ longitude, latitude }): Point => [
    longitude,
    latitude,
  ]);
  const costInSearches = Math.ceil(stops.length ** 2 / 2);
  const { canSearch } = await countSearch(await getUserId(), costInSearches);
  const times = canSearch ? await getDriveTimes(stops) : guessDriveTimes(stops);

  const bestOrder = findBestOrder(places.map(staysInPlace), times);
  if (bestOrder.every((stop, position) => stop === position))
    return `${getDayName(dayNumber)} already has the best order.`;
  return saveOrder(
    tripId,
    dayNumber,
    bestOrder.map((stop) => places[stop].id),
    (latest) => describePlaces(latest) === describePlaces(places),
  );
}
