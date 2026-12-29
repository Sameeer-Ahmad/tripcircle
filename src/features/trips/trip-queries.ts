import { getUserId } from "@/features/auth/session";
import { getMember } from "@/features/trips/trip-access";
import type { Trip } from "@/generated/prisma/client";
import {
  formatDates,
  formatShortDate,
  getToday,
  toDateInput,
} from "@/lib/dates";
import { db } from "@/lib/db";
import { getCover, getDaysToGo, isFinished } from "@/lib/trips";

function toTripCard(trip: Trip, today: Date) {
  const { id, name, startDate, endDate, dayCount } = trip;
  const dates = formatDates(startDate, endDate);

  return {
    id,
    name,
    cover: getCover(trip),
    dates: isFinished(trip, today) ? `Finished, ${dates}` : dates,
    startDate: toDateInput(startDate),
    endDate: toDateInput(endDate),
    leaves: startDate ? formatShortDate(startDate) : "",
    dayCount,
    daysToGo: getDaysToGo(trip, today),
  };
}

export type TripCardInfo = ReturnType<typeof toTripCard>;

export async function getMyTrips() {
  const userId = await getUserId();
  const savedTrips = await db.trip.findMany({
    where: { members: { some: { userId } } },
    orderBy: { createdAt: "desc" },
  });

  const today = getToday();
  const trips = savedTrips.map((trip) => toTripCard(trip, today));
  const [nextTrip] = trips
    .filter(({ daysToGo }) => daysToGo !== undefined)
    .toSorted((a, b) => a.startDate.localeCompare(b.startDate));
  const otherTrips = trips.filter((trip) => trip !== nextTrip);

  return { nextTrip, otherTrips };
}

export async function getTrip(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return null;

  const trip = await db.trip.findUnique({ where: { id: tripId } });
  return trip && toTripCard(trip, getToday());
}
