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
import { canEditTrip } from "@/lib/roles";
import { formatCount } from "@/lib/text";
import { ideasDay } from "@/lib/trip-days";
import { coverPlaces, getCover, getDaysToGo, isFinished } from "@/lib/trips";

const isPlanned = { dayNumber: { not: ideasDay } };

function getTripParts(userId: string, today: Date) {
  return {
    polls: { where: { isClosed: false, votes: { none: { userId } } } },
    packing: {
      where: {
        ticks: { none: { userId } },
        OR: [{ broughtById: null }, { broughtById: userId }],
      },
    },
    members: {
      include: {
        person: true,
        freeDays: { where: { day: { gte: today } }, take: 1 },
      },
      orderBy: { joinedAt: "asc" },
    },
    places: coverPlaces,
    _count: { select: { places: { where: isPlanned } } },
  } satisfies Prisma.TripInclude;
}

type TripWithParts = Prisma.TripGetPayload<{
  include: ReturnType<typeof getTripParts>;
}>;

function isAskedForFreeDays(
  { startDate, members }: TripWithParts,
  userId: string,
) {
  const answers = members.filter(
    ({ role, freeDays }) => canEditTrip(role) && freeDays.length > 0,
  );
  const hasAnswered = answers.some((member) => member.userId === userId);
  return !startDate && answers.length > 0 && !hasAnswered;
}

function listTodos(trip: TripWithParts, userId: string) {
  const { polls, packing } = trip;

  return [
    {
      path: "votes",
      count: Number(isAskedForFreeDays(trip, userId)),
      text: "Mark your free days",
    },
    {
      path: "votes",
      count: polls.length,
      text: `${formatCount(polls.length, "vote")} waiting for you`,
    },
    {
      path: "packing",
      count: packing.length,
      text: `${formatCount(packing.length, "thing")} to pack`,
    },
  ].filter(({ count }) => count > 0);
}

function toTripCard(trip: TripWithParts, member: TripMember, today: Date) {
  const { role, userId } = member;
  const { id, name, startDate, endDate, dayCount } = trip;
  const finished = isFinished(trip, today);
  const dates = formatDates(startDate, endDate);

  return {
    id,
    name,
    role,
    cover: getCover(trip),
    dates: finished ? `Finished, ${dates}` : dates,
    startDate: toDateInput(startDate),
    endDate: toDateInput(endDate),
    leaves: startDate ? formatShortDate(startDate) : "",
    dayCount,
    placeCount: trip._count.places,
    daysToGo: getDaysToGo(trip, today),
    friends: listFriends(trip.members, userId),
    todos: canEditTrip(role) && !finished ? listTodos(trip, userId) : [],
  };
}

export type TripCardInfo = ReturnType<typeof toTripCard>;

export async function getMyTrips() {
  const userId = await getUserId();
  const today = getToday();
  const memberships = await db.tripMember.findMany({
    where: { userId },
    include: { trip: { include: getTripParts(userId, today) } },
    orderBy: { trip: { createdAt: "desc" } },
  });

  const trips = memberships.map(({ trip, ...member }) =>
    toTripCard(trip, member, today),
  );
  const [nextTrip] = trips
    .filter(({ daysToGo }) => daysToGo !== undefined)
    .toSorted((a, b) => a.startDate.localeCompare(b.startDate));
  const otherTrips = trips.filter((trip) => trip !== nextTrip);

  return { nextTrip, otherTrips };
}
