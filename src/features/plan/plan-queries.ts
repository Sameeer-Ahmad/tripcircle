import { getMember } from "@/features/trips/trip-access";
import type { Prisma } from "@/generated/prisma/client";
import { formatDates, getToday } from "@/lib/dates";
import { db } from "@/lib/db";
import { canEditTrip } from "@/lib/roles";
import { listTripDays } from "@/lib/trip-days";
import { getCover, getDaysToGo } from "@/lib/trips";

const planParts = {
  days: true,
  places: {
    omit: { createdAt: true, tripId: true, addedBy: true },
    orderBy: [{ dayNumber: "asc" }, { position: "asc" }],
  },
} satisfies Prisma.TripInclude;

export async function getTripPlan(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return null;

  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: planParts,
  });
  if (!trip) return null;

  return {
    id: trip.id,
    name: trip.name,
    cover: getCover(trip),
    dates: formatDates(trip.startDate, trip.endDate),
    daysToGo: getDaysToGo(trip, getToday()),
    hasEndDate: trip.endDate !== null,
    days: listTripDays(trip),
    places: trip.places,
    canEdit: canEditTrip(member.role),
  };
}

export type TripPlan = NonNullable<Awaited<ReturnType<typeof getTripPlan>>>;
export type Place = TripPlan["places"][number];
