import { listFriends } from "@/features/friends/friend-list";
import { getMember } from "@/features/trips/trip-access";
import type { Prisma } from "@/generated/prisma/client";
import { formatDates, getToday, toDateInput } from "@/lib/dates";
import { db } from "@/lib/db";
import { getRoads, type Road } from "@/lib/roads";
import { canEditTrip } from "@/lib/roles";
import type { Point } from "@/lib/route-line";
import { getRouteStops } from "@/lib/route-stops";
import { getPlacesOfDay } from "@/lib/place-order";
import { listTripDays } from "@/lib/trip-days";
import { getCover, getDaysToGo } from "@/lib/trips";
import { getDateOfDay, getWeather, type Weather } from "@/lib/weather";

export const planParts = {
  days: true,
  places: {
    include: { photo: true },
    omit: {
      createdAt: true,
      tripId: true,
      addedBy: true,
      photoUrl: true,
      nextPhotoSearch: true,
    },
    orderBy: [{ dayNumber: "asc" }, { position: "asc" }],
  },
} satisfies Prisma.TripInclude;

const photoParts = {
  select: {
    id: true,
    dayNumber: true,
    latitude: true,
    longitude: true,
    isPublic: true,
    addedBy: { select: { name: true } },
  },
  orderBy: [{ dayNumber: "asc" }, { takenAt: "asc" }, { createdAt: "asc" }],
} satisfies Prisma.Trip$photosArgs;

export type TripWithPlan = Prisma.TripGetPayload<{ include: typeof planParts }>;

export function toPlan(trip: TripWithPlan) {
  return {
    id: trip.id,
    name: trip.name,
    cover: getCover(trip),
    dates: formatDates(trip.startDate, trip.endDate),
    startDate: toDateInput(trip.startDate),
    hasEndDate: trip.endDate !== null,
    isPublic: trip.isPublic,
    days: listTripDays(trip),
    places: trip.places,
  };
}

export async function getTripPlan(tripId: string) {
  const member = await getMember(tripId);
  if (!member) return null;

  const trip = await db.trip.findUnique({
    where: { id: tripId },
    include: {
      ...planParts,
      invites: true,
      photos: photoParts,
      members: { include: { person: true }, orderBy: { joinedAt: "asc" } },
    },
  });
  if (!trip) return null;
  const isOwner = member.role === "OWNER";

  return {
    ...toPlan(trip),
    daysToGo: getDaysToGo(trip, getToday()),
    photos: trip.photos,
    myId: member.userId,
    isOwner,
    canEdit: canEditTrip(member.role),
    friends: listFriends(trip.members, member.userId),
    invites: isOwner ? trip.invites : [],
  };
}

export type TripPlan = NonNullable<Awaited<ReturnType<typeof getTripPlan>>>;
export type Place = TripPlan["places"][number];
export type Photo = TripPlan["photos"][number];

export type DayRoute = {
  dayNumber: number;
  stops: Point[];
  roads?: (Road | null)[];
};

async function getDayRoute(
  places: Place[],
  dayNumber: number,
): Promise<DayRoute> {
  const stops = getRouteStops(places, dayNumber);
  const roads = stops.length
    ? await getRoads(stops).catch(() => undefined)
    : [];
  return { dayNumber, stops, roads };
}

export function getDayRoutes({ days, places }: TripPlan) {
  return Promise.all(
    days.map(({ dayNumber }) => getDayRoute(places, dayNumber)),
  );
}

export type DayWeather = Weather | undefined;

export function getTripWeather({
  startDate,
  days,
  places,
}: TripPlan): Promise<DayWeather[]> {
  return Promise.all(
    days.map(async ({ dayNumber }) => {
      const [firstPlace] = getPlacesOfDay(places, dayNumber);
      if (!startDate || !firstPlace) return undefined;
      return getWeather(firstPlace, getDateOfDay(startDate, dayNumber));
    }),
  );
}
