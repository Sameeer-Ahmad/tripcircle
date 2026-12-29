import { z } from "zod";
import { findUserId } from "@/features/auth/session";
import { listFriends } from "@/features/friends/friend-list";
import { formatDates } from "@/lib/dates";
import { db } from "@/lib/db";
import type { FriendRole } from "@/lib/roles";
import { coverPlaces, getCover } from "@/lib/trips";

export async function findInvite(token: string) {
  if (!z.uuid().safeParse(token).success) return null;

  return db.invite.findUnique({
    where: { token },
    include: {
      trip: {
        include: {
          members: { include: { person: true }, orderBy: { joinedAt: "asc" } },
          places: coverPlaces,
        },
      },
    },
  });
}

export async function getInvitation(token: string) {
  const userId = await findUserId();
  const invite = await findInvite(token);
  if (!invite) return null;

  const { trip, role } = invite;
  const friends = listFriends(trip.members, userId);

  return {
    token,
    tripId: trip.id,
    tripName: trip.name,
    dates: formatDates(trip.startDate, trip.endDate),
    cover: getCover(trip),
    role: role as FriendRole,
    friends,
    isInTrip: friends.some(({ isMe }) => isMe),
    isLoggedIn: Boolean(userId),
  };
}

export type Invitation = NonNullable<Awaited<ReturnType<typeof getInvitation>>>;
