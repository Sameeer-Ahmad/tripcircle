"use server";

import { refresh } from "next/cache";
import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { makeNewLink } from "@/features/friends/new-link";
import { personNameSchema } from "@/features/friends/person-name";
import { tellFriends } from "@/features/live/tell-friends";
import { returnItemsToEveryone } from "@/features/packing/return-items";
import {
  changeTrip,
  lockTrip,
  type Transaction,
} from "@/features/trips/change-trip";
import { getMember, getOwnerProblem } from "@/features/trips/trip-access";
import { db } from "@/lib/db";
import { friendRoleNames, roleNames, type FriendRole } from "@/lib/roles";

const friendIsGone = "This person isn't in the trip any more.";

const friendIdSchema = z.uuid();
const roleSchema = z.enum(friendRoleNames);

export async function saveMyName(newName: string) {
  const userId = await getUserId();
  const name = personNameSchema.safeParse(newName);
  if (!name.success) return name.error.issues[0].message;

  await db.$transaction(async (tx) => {
    const { memberships } = await tx.person.upsert({
      where: { id: userId },
      create: { id: userId, name: name.data },
      update: { name: name.data },
      include: { memberships: true },
    });
    for (const { tripId } of memberships)
      await tellFriends(tx, { tripId, userId });
  });
  refresh();
}

function findFriend(tx: Transaction, tripId: string, friendId: string) {
  return tx.tripMember.findFirst({
    where: { tripId, userId: friendId, role: { not: "OWNER" } },
    include: { person: true },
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
    if (!friend) return { problem: friendIsGone };

    await tx.tripMember.update({
      where: { tripId_userId: { tripId, userId } },
      data: { role },
    });
    if (role === "VIEWER") await makeNewLink(tx, tripId, "HELPER");
    return {
      news: `made ${friend.person.name} a ${roleNames[role].toLowerCase()}`,
    };
  });
}

export async function removeFriend(tripId: string, friendId: string) {
  const notAllowed = await getOwnerProblem(tripId);
  if (notAllowed) return notAllowed;
  const userId = friendIdSchema.parse(friendId);

  return changeTrip(tripId, async (tx) => {
    const friend = await findFriend(tx, tripId, userId);
    if (!friend) return { problem: friendIsGone };

    await tx.tripMember.delete({
      where: { tripId_userId: { tripId, userId } },
    });
    await returnItemsToEveryone(tx, tripId, userId);
    for (const role of friendRoleNames) await makeNewLink(tx, tripId, role);
    return { news: `removed ${friend.person.name}` };
  });
}

export async function leaveTrip(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return;
  if (member.role === "OWNER") return "This is your trip. You can delete it.";

  const { userId } = member;
  await db.$transaction(async (tx) => {
    await lockTrip(tx, tripId);
    await tx.tripMember.delete({
      where: { tripId_userId: { tripId, userId } },
    });
    await returnItemsToEveryone(tx, tripId, userId);
    await tellFriends(tx, { tripId, userId, news: "left the trip" });
  });
}
