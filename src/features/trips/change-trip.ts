import { refresh } from "next/cache";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";

export type Transaction = Prisma.TransactionClient;

export async function lockTrip(tx: Transaction, tripId: string) {
  const [trip] = await tx.$queryRaw<{ dayCount: number }[]>`
    SELECT "dayCount" FROM "Trip" WHERE id = ${tripId}::uuid FOR UPDATE
  `;
  return trip;
}

export async function changeTrip(
  tripId: string,
  change: (tx: Transaction, dayCount: number) => Promise<string | void>,
) {
  const problem = await db.$transaction(async (tx) => {
    const trip = await lockTrip(tx, tripId);
    if (!trip) return "This trip was already deleted.";
    return change(tx, trip.dayCount);
  });

  refresh();
  if (problem) return problem;
}
