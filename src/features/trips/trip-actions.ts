"use server";

import { refresh } from "next/cache";
import { getUserId } from "@/features/auth/session";
import { clearExtraDays } from "@/features/plan/extra-days";
import { changeTrip } from "@/features/trips/change-trip";
import { saveNewTrip } from "@/features/trips/new-trip";
import { getOwnerProblem } from "@/features/trips/trip-access";
import { tripSchema, type TripDetails } from "@/features/trips/trip-schema";
import { deleteTripFiles } from "@/lib/files";
import { getDayCount } from "@/lib/trips";

export async function createTrip(details: TripDetails) {
  const userId = await getUserId();
  const trip = tripSchema.safeParse(details);
  if (!trip.success) return trip.error.issues[0].message;

  const problem = await saveNewTrip(userId, {
    ...trip.data,
    dayCount: getDayCount(trip.data, 1),
  });
  if (problem) return problem;
  refresh();
}

export async function updateTrip(tripId: string, details: TripDetails) {
  const notAllowed = await getOwnerProblem(tripId);
  if (notAllowed) return notAllowed;
  const trip = tripSchema.safeParse(details);
  if (!trip.success) return trip.error.issues[0].message;

  return changeTrip(tripId, async (tx, oldDayCount) => {
    const dayCount = getDayCount(trip.data, oldDayCount);
    await tx.trip.update({
      where: { id: tripId },
      data: { ...trip.data, dayCount },
    });
    await clearExtraDays(tx, tripId, dayCount);
    return { news: "changed the name or dates of the trip" };
  });
}

export async function deleteTrip(tripId: string) {
  const notAllowed = await getOwnerProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    const { name } = await tx.trip.delete({ where: { id: tripId } });
    return {
      news: `deleted ${name}`,
      afterwards: () => deleteTripFiles(tripId),
    };
  });
}
