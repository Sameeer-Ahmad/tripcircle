import type { Prisma } from "@/generated/prisma/client";
import { addDays, countDays } from "@/lib/dates";
import { formatCount } from "@/lib/text";
import { ideasDay } from "@/lib/trip-days";

export const maxTripDays = 30;
export const maxTripsPerPerson = 20;
export const maxPeoplePerTrip = 20;

type TripDates = { startDate: Date | null; endDate: Date | null };
type TripLength = TripDates & { dayCount: number };

const covers = ["lake", "valley", "river"];

const coverKinds = ["beach", "nature", "snow", "sight", "temple"];

export const coverPlaces = {
  where: {
    dayNumber: { not: ideasDay },
    kind: { in: coverKinds },
    photoUrl: { not: null },
  },
  select: { dayNumber: true, kind: true, photo: true },
  orderBy: [{ dayNumber: "asc" }, { position: "asc" }],
  take: 1,
} satisfies Prisma.Trip$placesArgs;

type TripWithCover = {
  id: string;
  cover: string | null;
  places: {
    dayNumber: number;
    kind: string;
    photo: { url: string } | null;
  }[];
};

export function getSampleCover(name: string) {
  return `/photos/covers/${name}.jpg`;
}

export function getSamplePhoto(placeName: string) {
  const fileName = placeName
    .toLowerCase()
    .replaceAll("'", "")
    .replaceAll(" ", "-");
  return `/photos/places/${fileName}.jpg`;
}

export function getCover({ id, cover, places }: TripWithCover) {
  if (cover) return getSampleCover(cover);

  const place = places.find(
    ({ dayNumber, kind, photo }) =>
      dayNumber !== ideasDay && coverKinds.includes(kind) && photo,
  );
  const firstCover = covers[parseInt(id[0], 16) % covers.length];
  return place?.photo?.url ?? getSampleCover(firstCover);
}

export function getTripSummary(dayCount: number, placeCount: number) {
  return `${formatCount(dayCount, "day")}, ${formatCount(placeCount, "place")}`;
}

export function isFinished(
  { startDate, endDate, dayCount }: TripLength,
  today: Date,
) {
  if (!startDate) return false;
  return (endDate ?? addDays(startDate, dayCount - 1)) < today;
}

export function getDaysToGo(trip: TripLength, today: Date) {
  if (!trip.startDate || isFinished(trip, today)) return undefined;
  return Math.max(countDays(today, trip.startDate), 0);
}

export function formatCountdown(daysToGo: number) {
  if (daysToGo === 0) return "Happening now";
  if (daysToGo === 1) return "Tomorrow";
  return `In ${daysToGo} days`;
}

export function getDayCount(
  { startDate, endDate }: TripDates,
  currentCount: number,
) {
  if (!startDate || !endDate) return currentCount;
  return countDays(startDate, endDate) + 1;
}
