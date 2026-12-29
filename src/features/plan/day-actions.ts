"use server";

import { z } from "zod";
import { clearExtraDays } from "@/features/plan/extra-days";
import { changeTrip, type Transaction } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import { maxNameLength } from "@/lib/text";
import { maxTripDays } from "@/lib/trips";

const daysHaveChanged = "The days have just changed. Please look again.";

const titleSchema = z
  .string()
  .trim()
  .max(maxNameLength, "Use a shorter title.");

export async function renameDay(
  tripId: string,
  dayNumber: number,
  newTitle: string,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const title = titleSchema.safeParse(newTitle);
  if (!title.success) return title.error.issues[0].message;

  return changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber < 1 || dayNumber > dayCount)
      return "That day isn't in the trip any more.";

    await tx.tripDay.upsert({
      where: { tripId_dayNumber: { tripId, dayNumber } },
      create: { tripId, dayNumber, title: title.data },
      update: { title: title.data },
    });
  });
}

async function saveDayCount(tx: Transaction, tripId: string, dayCount: number) {
  if (dayCount < 1 || dayCount > maxTripDays)
    return `A trip can have 1 to ${maxTripDays} days.`;

  const trip = await tx.trip.findUniqueOrThrow({ where: { id: tripId } });
  if (trip.endDate) return "The dates of the trip decide how many days it has.";

  await tx.trip.update({ where: { id: tripId }, data: { dayCount } });
  await clearExtraDays(tx, tripId, dayCount);
}

export async function addDay(tripId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, (tx, dayCount) =>
    saveDayCount(tx, tripId, dayCount + 1),
  );
}

export async function removeDay(tripId: string, dayNumber: number) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber !== dayCount) return daysHaveChanged;
    return saveDayCount(tx, tripId, dayCount - 1);
  });
}
