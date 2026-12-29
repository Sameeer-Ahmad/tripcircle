import { addDays, formatShortDate } from "@/lib/dates";

export const ideasDay = 0;
export const wholeTrip = 0;

const ideasColor = "#565b7d";
const dayColors = ["#c9341a", "#4a3fb5", "#0f5f99", "#0b6e61", "#a8326e"];

export function getDayColor(dayNumber: number) {
  if (dayNumber === ideasDay) return ideasColor;
  return dayColors[(dayNumber - 1) % dayColors.length];
}

export function getDayName(dayNumber: number) {
  return dayNumber === ideasDay ? "Ideas" : `Day ${dayNumber}`;
}

export function getBookingDay(dayNumber: number) {
  return dayNumber === wholeTrip ? "Whole trip" : `Day ${dayNumber}`;
}

type TripWithDays = {
  startDate: Date | null;
  dayCount: number;
  days: { dayNumber: number; title: string }[];
};

export function listTripDays({ startDate, dayCount, days }: TripWithDays) {
  return Array.from({ length: dayCount }, (_, index) => {
    const dayNumber = index + 1;
    const saved = days.find((day) => day.dayNumber === dayNumber);

    return {
      dayNumber,
      title: saved?.title ?? "",
      date: startDate ? formatShortDate(addDays(startDate, index)) : "",
    };
  });
}

export type TripDayInfo = ReturnType<typeof listTripDays>[number];
