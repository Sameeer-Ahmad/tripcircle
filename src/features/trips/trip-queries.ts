import { getUserId } from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
import {
  formatDates,
  formatShortDate,
  getToday,
  toDateInput,
} from "@/lib/dates";
import { db } from "@/lib/db";
import { ideasDay } from "@/lib/trip-days";
import { getCover, getDaysToGo, isFinished } from "@/lib/trips";

const placeCount = {
  _count: { select: { places: { where: { dayNumber: { not: ideasDay } } } } },
} satisfies Prisma.TripInclude;

type CountedTrip = Prisma.TripGetPayload<{ include: typeof placeCount }>;

function toTripCard(trip: CountedTrip, today: Date) {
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
    placeCount: trip._count.places,
    daysToGo: getDaysToGo(trip, today),
  };
}

export type TripCardInfo = ReturnType<typeof toTripCard>;

export async function getMyTrips() {
  const userId = await getUserId();
  const savedTrips = await db.trip.findMany({
    where: { members: { some: { userId } } },
    include: placeCount,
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
