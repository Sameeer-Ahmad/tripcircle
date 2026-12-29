import { cache } from "react";
import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { db } from "@/lib/db";

export const getMember = cache(async (tripId: string) => {
  const userId = await getUserId();
  if (!z.uuid().safeParse(tripId).success) return null;

  return db.tripMember.findUnique({
    where: { tripId_userId: { tripId, userId } },
  });
});

export async function getOwnerProblem(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return "You're not in this trip any more.";
  if (member.role !== "OWNER") return "Only the owner can do this.";
}
