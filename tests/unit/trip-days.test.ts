import { getBookingDay, getDayColor, listTripDays } from "@/lib/trip-days";

test("lists every day with its title and date", () => {
  const days = listTripDays({
    startDate: new Date("2027-02-27"),
    dayCount: 3,
    days: [{ dayNumber: 2, title: "Hills" }],
  });

  expect(days).toMatchObject([
    { dayNumber: 1, title: "", date: "Sat 27 Feb" },
    { dayNumber: 2, title: "Hills", date: "Sun 28 Feb" },
    { dayNumber: 3, title: "", date: "Mon 1 Mar" },
  ]);
});

test("starts again with the first color on day 6", () => {
  expect(getDayColor(6)).toBe(getDayColor(1));
  expect(getDayColor(2)).not.toBe(getDayColor(1));
});

test("a booking is for one day or for the whole trip", () => {
  expect(getBookingDay(0)).toBe("Whole trip");
  expect(getBookingDay(2)).toBe("Day 2");
});
