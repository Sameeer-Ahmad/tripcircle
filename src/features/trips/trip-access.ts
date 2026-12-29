import { cache } from "react";
import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { db } from "@/lib/db";
import { canEditTrip } from "@/lib/roles";

export const getMember = cache(async (tripId: string) => {
  const userId = await getUserId();
  if (!z.uuid().safeParse(tripId).success) return null;

  return db.tripMember.findUnique({
    where: { tripId_userId: { tripId, userId } },
  });
});

const notInTrip = "You're not in this trip any more.";

export async function getEditProblem(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return notInTrip;
  if (!canEditTrip(member.role))
    return "Only the owner and helpers can change the plan.";
}

export async function getOwnerProblem(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return notInTrip;
  if (member.role !== "OWNER") return "Only the owner can do this.";
}
