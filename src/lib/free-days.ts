import { addDays, toDateInput } from "@/lib/dates";

export const maxMonthsAhead = 12;
const maxChoices = 3;

export type FreeDay = { userId: string; day: string };

export type DateChoice = {
  startDate: string;
  endDate: string;
  freeIds: string[];
};

export function getDaysOf(freeDays: FreeDay[], userId: string) {
  return freeDays
    .filter((freeDay) => freeDay.userId === userId)
    .map(({ day }) => day);
}

function listDaysFrom(startDate: string, dayCount: number) {
  return Array.from({ length: dayCount }, (_, index) =>
    toDateInput(addDays(new Date(startDate), index)),
  );
}

function isOverlapping(a: DateChoice, b: DateChoice) {
  return a.startDate <= b.endDate && b.startDate <= a.endDate;
}

export function findBestDates(freeDays: FreeDay[], dayCount: number) {
  const userIds = [...new Set(freeDays.map(({ userId }) => userId))];
  const firstDays = [...new Set(freeDays.map(({ day }) => day))].toSorted();
  const daysOf = new Map(
    userIds.map((userId) => [userId, new Set(getDaysOf(freeDays, userId))]),
  );

  const choices = firstDays
    .map((startDate): DateChoice => {
      const days = listDaysFrom(startDate, dayCount);
      const freeIds = userIds.filter((userId) =>
        days.every((day) => daysOf.get(userId)?.has(day)),
      );
      return { startDate, endDate: days[dayCount - 1], freeIds };
    })
    .filter(({ freeIds }) => freeIds.length > 0)
    .toSorted((a, b) => b.freeIds.length - a.freeIds.length);

  const bestDates: DateChoice[] = [];
  for (const choice of choices) {
    const isTaken = bestDates.some((other) => isOverlapping(other, choice));
    if (!isTaken && bestDates.length < maxChoices) bestDates.push(choice);
  }
  return bestDates;
}
