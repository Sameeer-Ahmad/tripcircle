import { getMember } from "@/features/trips/trip-access";
import { db } from "@/lib/db";

export async function getPackingItems(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return [];

  const items = await db.packingItem.findMany({
    where: { tripId },
    include: { ticks: true },
    orderBy: { createdAt: "asc" },
  });
  return items.map(({ id, text, broughtById, ticks }) => ({
    id,
    text,
    broughtById,
    tickedIds: ticks.map(({ userId }) => userId),
  }));
}

export type PackingItem = Awaited<ReturnType<typeof getPackingItems>>[number];
