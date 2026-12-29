"use server";

import { getUserId } from "@/features/auth/session";
import { tellFriends } from "@/features/live/tell-friends";
import { deleteLogin } from "@/features/profile/delete-login";
import { deletePersonFiles } from "@/features/profile/person-files";
import type { Role } from "@/generated/prisma/client";
import { db } from "@/lib/db";

const newsForFriends: Record<Role, string> = {
  OWNER: "deleted this trip",
  HELPER: "left the trip",
  VIEWER: "left the trip",
};

export async function deleteAccount() {
  const userId = await getUserId();
  const addedByMe = { some: { addedById: userId } };
  const trips = await db.trip.findMany({
    where: {
      OR: [
        { members: { some: { userId } } },
        { photos: addedByMe },
        { bookings: addedByMe },
      ],
    },
    select: { id: true, members: { where: { userId } } },
  });
  const ownTripIds = trips
    .filter(({ members }) => members[0]?.role === "OWNER")
    .map(({ id }) => id);

  await deletePersonFiles(userId, ownTripIds);

  await db.$transaction(async (tx) => {
    for (const { id: tripId, members } of trips) {
      const news = members[0] && newsForFriends[members[0].role];
      await tellFriends(tx, { tripId, userId, news });
    }
    await tx.trip.deleteMany({ where: { id: { in: ownTripIds } } });
    await tx.person.deleteMany({ where: { id: userId } });
  });

  await deleteLogin(userId);
}
