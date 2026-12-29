import { addMe } from "@/features/auth/add-me";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { friendRoleNames } from "@/lib/roles";
import { maxTripsPerPerson } from "@/lib/trips";

export async function saveNewTrip(
  userId: string,
  trip: Prisma.TripCreateInput,
) {
  await addMe();

  return db.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT id FROM "Person" WHERE id = ${userId}::uuid FOR UPDATE
    `;
    const tripCount = await tx.tripMember.count({
      where: { userId, role: "OWNER" },
    });
    if (tripCount >= maxTripsPerPerson)
      return `You can have up to ${maxTripsPerPerson} trips. Delete one first.`;

    await tx.trip.create({
      data: {
        ...trip,
        members: { create: { userId, role: "OWNER" } },
        invites: { create: friendRoleNames.map((role) => ({ role })) },
      },
    });
  });
}
