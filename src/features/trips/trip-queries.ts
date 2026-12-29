import { getUserId } from "@/features/auth/session";
import { listFriends } from "@/features/friends/friend-list";
import type { Prisma, TripMember } from "@/generated/prisma/client";
import {
  formatDates,
  formatShortDate,
  getToday,
  toDateInput,
} from "@/lib/dates";
import { db } from "@/lib/db";
import { ideasDay } from "@/lib/trip-days";
import { getCover, getDaysToGo, isFinished } from "@/lib/trips";

const tripParts = {
  members: { include: { person: true }, orderBy: { joinedAt: "asc" } },
  _count: { select: { places: { where: { dayNumber: { not: ideasDay } } } } },
} satisfies Prisma.TripInclude;

type TripWithParts = Prisma.TripGetPayload<{ include: typeof tripParts }>;

function toTripCard(trip: TripWithParts, member: TripMember, today: Date) {
  const { id, name, startDate, endDate, dayCount } = trip;
  const dates = formatDates(startDate, endDate);

  return {
    id,
    name,
    role: member.role,
    cover: getCover(trip),
    dates: isFinished(trip, today) ? `Finished, ${dates}` : dates,
    startDate: toDateInput(startDate),
    endDate: toDateInput(endDate),
    leaves: startDate ? formatShortDate(startDate) : "",
    dayCount,
    placeCount: trip._count.places,
    daysToGo: getDaysToGo(trip, today),
    friends: listFriends(trip.members, member.userId),
  };
}

export type TripCardInfo = ReturnType<typeof toTripCard>;

export async function getMyTrips() {
  const userId = await getUserId();
  const memberships = await db.tripMember.findMany({
    where: { userId },
    include: { trip: { include: tripParts } },
    orderBy: { trip: { createdAt: "desc" } },
  });

  const today = getToday();
  const trips = memberships.map(({ trip, ...member }) =>
    toTripCard(trip, member, today),
  );
  const [nextTrip] = trips
    .filter(({ daysToGo }) => daysToGo !== undefined)
    .toSorted((a, b) => a.startDate.localeCompare(b.startDate));
  const otherTrips = trips.filter((trip) => trip !== nextTrip);

  return { nextTrip, otherTrips };
}
