"use server";

import { z } from "zod";
import { clearExtraDays } from "@/features/plan/extra-days";
import { changeTrip } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import { maxNameLength } from "@/lib/text";
import { maxTripDays } from "@/lib/trips";

const titleSchema = z
  .string()
  .trim()
  .max(maxNameLength, "Use a shorter title.");

const dayCountSchema = z.int().min(1).max(maxTripDays);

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

export async function setDayCount(tripId: string, newCount: number) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const dayCount = dayCountSchema.safeParse(newCount);
  if (!dayCount.success) return `A trip can have 1 to ${maxTripDays} days.`;

  return changeTrip(tripId, async (tx) => {
    const trip = await tx.trip.findUniqueOrThrow({ where: { id: tripId } });
    if (trip.endDate)
      return "The dates of the trip decide how many days it has.";

    await tx.trip.update({
      where: { id: tripId },
      data: { dayCount: dayCount.data },
    });
    await clearExtraDays(tx, tripId, dayCount.data);
  });
}
