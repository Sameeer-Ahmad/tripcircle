import {
  addDays,
  formatDates,
  formatMonth,
  formatShortDate,
  formatTime,
  listMonthDays,
} from "@/lib/dates";
import {
  formatCountdown,
  getDayCount,
  getDaysToGo,
  isFinished,
} from "@/lib/trips";

const firstDay = new Date("2027-01-08");
const lastDay = new Date("2027-01-12");

test("shows the dates of a trip", () => {
  expect(formatDates(firstDay, lastDay)).toBe("8 to 12 January 2027");
  expect(formatDates(null, null)).toBe("No dates yet");
});

test("goes to the next year after 31 December", () => {
  const newYear = addDays(new Date("2026-12-31"), 1);
  expect(formatShortDate(newYear)).toBe("Fri 1 Jan");
});

test.each([
  ["00:05", "12:05 am"],
  ["09:07", "9:07 am"],
  ["12:00", "12:00 pm"],
  ["13:30", "1:30 pm"],
])("shows %s as %s", (time, shown) => {
  expect(formatTime(time)).toBe(shown);
});

test("counts the first and the last day", () => {
  expect(getDayCount({ startDate: firstDay, endDate: lastDay }, 1)).toBe(5);
  expect(getDayCount({ startDate: firstDay, endDate: firstDay }, 9)).toBe(1);
});

test("keeps the old day count without a last day", () => {
  expect(getDayCount({ startDate: firstDay, endDate: null }, 4)).toBe(4);
});

test("says when a trip starts and when it is over", () => {
  const dayBefore = new Date("2027-01-07");
  const dayAfter = new Date("2027-01-13");
  const trip = { startDate: firstDay, endDate: lastDay, dayCount: 5 };

  expect(getDaysToGo(trip, dayBefore)).toBe(1);
  expect(getDaysToGo(trip, lastDay)).toBe(0);
  expect(getDaysToGo(trip, dayAfter)).toBeUndefined();
  expect(isFinished(trip, lastDay)).toBe(false);
  expect(isFinished(trip, dayAfter)).toBe(true);
});

test("a trip without a last day is over when its days are over", () => {
  const trip = { startDate: firstDay, endDate: null, dayCount: 5 };

  expect(isFinished(trip, lastDay)).toBe(false);
  expect(isFinished(trip, new Date("2027-01-13"))).toBe(true);
});

test("says how long it takes until a trip starts", () => {
  expect(formatCountdown(0)).toBe("Happening now");
  expect(formatCountdown(1)).toBe("Tomorrow");
  expect(formatCountdown(26)).toBe("In 26 days");
});

test("a month starts on the right weekday and has all its days", () => {
  const january = listMonthDays(new Date("2027-01-19"));
  expect(formatMonth(january.days[0])).toBe("January 2027");
  expect(january.emptyCells).toBe(4);
  expect(january.days).toHaveLength(31);

  const leapMonth = listMonthDays(new Date("2028-02-01"));
  expect(leapMonth.days).toHaveLength(29);
});
