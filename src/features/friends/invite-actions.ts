"use server";

import { redirect } from "next/navigation";
import { addMe } from "@/features/auth/add-me";
import { addNextPath } from "@/features/auth/next-path";
import { findUserId } from "@/features/auth/session";
import { findInvite } from "@/features/friends/invite-queries";
import { makeNewLink } from "@/features/friends/new-link";
import { tellFriends } from "@/features/live/tell-friends";
import { changeTrip, lockTrip } from "@/features/trips/change-trip";
import { getOwnerProblem } from "@/features/trips/trip-access";
import { db } from "@/lib/db";
import type { FriendRole } from "@/lib/roles";
import { maxPeoplePerTrip } from "@/lib/trips";

const inviteIsGone = "This link doesn't work any more.";
const tripIsFull = `This trip already has ${maxPeoplePerTrip} people.`;

export async function replaceInvite(tripId: string, role: FriendRole) {
  const notAllowed = await getOwnerProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    await makeNewLink(tx, tripId, role);
    return { news: "" };
  });
}

export async function joinTrip(token: string) {
  const userId = await findUserId();
  if (!userId) redirect(addNextPath("/login", `/join/${token}`));
  const invite = await findInvite(token);
  if (!invite) return inviteIsGone;

  const { tripId, role } = invite;
  await addMe();

  return db.$transaction(async (tx) => {
    await lockTrip(tx, tripId);
    const linkStillWorks = await tx.invite.findUnique({ where: { token } });
    if (!linkStillWorks) return inviteIsGone;

    const members = await tx.tripMember.findMany({ where: { tripId } });
    if (members.some((member) => member.userId === userId)) return;
    if (members.length >= maxPeoplePerTrip) return tripIsFull;

    await tx.tripMember.create({ data: { tripId, userId, role } });
    await tellFriends(tx, { tripId, userId, news: "joined the trip" });
  });
}
