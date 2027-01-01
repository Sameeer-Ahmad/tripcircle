import { getMember } from "@/features/trips/trip-access";
import { getToday, toDateInput } from "@/lib/dates";
import { db } from "@/lib/db";
import type { FreeDay } from "@/lib/free-days";

export async function getFreeDays(tripId: string): Promise<FreeDay[]> {
  const member = await getMember(tripId);
  if (!member) return [];

  const freeDays = await db.freeDay.findMany({
    where: {
      tripId,
      day: { gte: getToday() },
      member: { role: { not: "VIEWER" } },
    },
    orderBy: { day: "asc" },
  });
  return freeDays.map(({ userId, day }) => ({ userId, day: toDateInput(day) }));
}
