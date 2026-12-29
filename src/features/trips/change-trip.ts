import { refresh } from "next/cache";
import { after } from "next/server";
import { getUserId } from "@/features/auth/session";
import { tellFriends } from "@/features/live/tell-friends";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export type Transaction = Prisma.TransactionClient;

type ChangeResult =
  { problem: string } | { news: string; afterwards?: () => Promise<void> };

export async function lockTrip(tx: Transaction, tripId: string) {
  const [trip] = await tx.$queryRaw<{ dayCount: number }[]>`
    SELECT "dayCount" FROM "Trip" WHERE id = ${tripId}::uuid FOR UPDATE
  `;
  return trip;
}

export async function changeTrip(
  tripId: string,
  change: (tx: Transaction, dayCount: number) => Promise<ChangeResult>,
) {
  const userId = await getUserId();

  const result = await db.$transaction(async (tx): Promise<ChangeResult> => {
    const trip = await lockTrip(tx, tripId);
    if (!trip) return { problem: "This trip was already deleted." };

    const result = await change(tx, trip.dayCount);
    if ("news" in result)
      await tellFriends(tx, { tripId, userId, news: result.news });
    return result;
  });

  refresh();
  if ("problem" in result) return result.problem;
  if (result.afterwards) after(result.afterwards);
}
