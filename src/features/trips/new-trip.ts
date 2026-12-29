import { addMe } from "@/features/auth/add-me";
import type { Prisma } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { maxTripsPerPerson } from "@/lib/trips";

export async function saveNewTrip(
  userId: string,
  trip: Prisma.TripCreateInput,
) {
  const tripCount = await db.tripMember.count({
    where: { userId, role: "OWNER" },
  });
  if (tripCount >= maxTripsPerPerson)
    return `You can have up to ${maxTripsPerPerson} trips. Delete one first.`;

  await addMe();
  await db.trip.create({
    data: { ...trip, members: { create: { userId, role: "OWNER" } } },
  });
}
