"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { findPublicTrip } from "@/features/public-trips/public-queries";
import { saveNewTrip } from "@/features/trips/new-trip";
import { addDays } from "@/lib/dates";

const wrongDate = "Choose a correct date.";
const lastPossibleDay = new Date("9999-12-31");
const startDateSchema = z.iso.date().or(z.literal(""));

export async function copyTrip(tripId: string, firstDay: string) {
  const userId = await getUserId();
  const startDate = startDateSchema.safeParse(firstDay);
  if (!startDate.success) return wrongDate;
  const trip = await findPublicTrip(tripId);
  if (!trip) return "This trip isn't public any more.";

  const { name, cover, dayCount, days, places } = trip;
  const start = startDate.data ? new Date(startDate.data) : null;
  const end = start && addDays(start, dayCount - 1);
  if (end && end > lastPossibleDay) return wrongDate;

  return saveNewTrip(userId, {
    name,
    cover,
    dayCount,
    startDate: start,
    endDate: end,
    days: {
      create: days.map(({ dayNumber, title }) => ({ dayNumber, title })),
    },
    places: {
      create: places.map(({ photo, ...place }) => ({
        ...place,
        id: undefined,
        photoUrl: photo?.url,
        addedBy: userId,
      })),
    },
  });
}
