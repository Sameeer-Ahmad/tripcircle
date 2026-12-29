import { getMember } from "@/features/trips/trip-access";
import { db } from "@/lib/db";

export async function getPolls(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return [];

  return db.poll.findMany({
    where: { tripId },
    include: { options: { orderBy: { position: "asc" } }, votes: true },
    orderBy: [{ isClosed: "asc" }, { createdAt: "desc" }],
  });
}

export type Poll = Awaited<ReturnType<typeof getPolls>>[number];
