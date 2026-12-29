"use server";

import { z } from "zod";
import { makeNewLink } from "@/features/friends/new-link";
import { changeTrip, type Transaction } from "@/features/trips/change-trip";
import { getMember, getOwnerProblem } from "@/features/trips/trip-access";
import { db } from "@/lib/db";
import { friendRoleNames, type FriendRole } from "@/lib/roles";

const friendIsGone = "This person isn't in the trip any more.";

const friendIdSchema = z.uuid();
const roleSchema = z.enum(friendRoleNames);

function findFriend(tx: Transaction, tripId: string, friendId: string) {
  return tx.tripMember.findFirst({
    where: { tripId, userId: friendId, role: { not: "OWNER" } },
  });
}

export async function changeRole(
  tripId: string,
  friendId: string,
  newRole: FriendRole,
) {
  const notAllowed = await getOwnerProblem(tripId);
  if (notAllowed) return notAllowed;
  const userId = friendIdSchema.parse(friendId);
  const role = roleSchema.parse(newRole);

  return changeTrip(tripId, async (tx) => {
    const friend = await findFriend(tx, tripId, userId);
    if (!friend) return friendIsGone;

    await tx.tripMember.update({
      where: { tripId_userId: { tripId, userId } },
      data: { role },
    });
    if (role === "VIEWER") await makeNewLink(tx, tripId, "HELPER");
  });
}

export async function removeFriend(tripId: string, friendId: string) {
  const notAllowed = await getOwnerProblem(tripId);
  if (notAllowed) return notAllowed;
  const userId = friendIdSchema.parse(friendId);

  return changeTrip(tripId, async (tx) => {
    const friend = await findFriend(tx, tripId, userId);
    if (!friend) return friendIsGone;

    await tx.tripMember.delete({
      where: { tripId_userId: { tripId, userId } },
    });
    for (const role of friendRoleNames) await makeNewLink(tx, tripId, role);
  });
}

export async function leaveTrip(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return;
  if (member.role === "OWNER") return "This is your trip. You can delete it.";

  const { userId } = member;
  await db.tripMember.delete({
    where: { tripId_userId: { tripId, userId } },
  });
}
