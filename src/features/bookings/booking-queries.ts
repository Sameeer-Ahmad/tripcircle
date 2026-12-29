import { getMember } from "@/features/trips/trip-access";
import { db } from "@/lib/db";
import { canEditTrip } from "@/lib/roles";

export async function getBookings(tripId: string) {
  const member = await getMember(tripId);
  if (!member || !canEditTrip(member.role)) return null;

  return db.booking.findMany({
    where: { tripId },
    omit: { tripId: true, createdAt: true, addedById: true },
    include: { addedBy: { select: { name: true } } },
    orderBy: [{ dayNumber: "asc" }, { createdAt: "asc" }],
  });
}

export type Booking = NonNullable<
  Awaited<ReturnType<typeof getBookings>>
>[number];

export async function findPaper(bookingId: string) {
  const booking = await db.booking.findUnique({ where: { id: bookingId } });
  if (!booking) return null;

  const member = await getMember(booking.tripId);
  if (!member || !canEditTrip(member.role)) return null;
  return booking.paper;
}
