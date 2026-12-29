import { countDays } from "@/lib/dates";

export const maxTripDays = 30;
export const maxTripsPerPerson = 20;

type TripDates = { startDate: Date | null; endDate: Date | null };

const covers = ["lake", "valley", "river"];

export function getCover({ id }: { id: string }) {
  return `/photos/covers/${covers[parseInt(id[0], 16) % covers.length]}.jpg`;
}

export function isFinished({ startDate, endDate }: TripDates, today: Date) {
  const lastDay = endDate ?? startDate;
  return lastDay !== null && lastDay < today;
}

export function getDaysToGo(trip: TripDates, today: Date) {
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
