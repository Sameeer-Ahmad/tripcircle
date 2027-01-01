"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { changeTrip } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import { addMonths, getToday } from "@/lib/dates";
import { maxMonthsAhead } from "@/lib/free-days";

const maxFreeDays = 400;
const daysSchema = z.array(z.iso.date()).max(maxFreeDays);

export async function saveFreeDays(tripId: string, newDays: string[]) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const userId = await getUserId();

  const today = getToday();
  const end = addMonths(today, maxMonthsAhead);
  const days = [...new Set(daysSchema.parse(newDays))]
    .map((day) => new Date(day))
    .filter((day) => day >= today && day < end);

  return changeTrip(tripId, async (tx) => {
    await tx.freeDay.deleteMany({ where: { tripId, userId } });
    await tx.freeDay.createMany({
      data: days.map((day) => ({ tripId, userId, day })),
    });
    return { news: "marked free days" };
  });
}
