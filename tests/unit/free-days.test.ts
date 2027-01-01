import { findBestDates } from "@/lib/free-days";

function markDays(userId: string, ...dates: number[]) {
  return dates.map((date) => ({ userId, day: `2027-01-${date}` }));
}

const asha = markDays("asha", 15, 16, 17);
const riya = markDays("riya", 16, 17, 18);
const aman = markDays("aman", 16, 17, 30, 31);

function readBestDates(freeDays: typeof asha, dayCount: number) {
  return findBestDates(freeDays, dayCount).map(
    ({ startDate, endDate, freeIds }) =>
      `${startDate.slice(-2)}-${endDate.slice(-2)}: ${freeIds.join(", ")}`,
  );
}

test("puts the dates that suit most people first", () => {
  expect(readBestDates([...asha, ...riya, ...aman], 2)).toEqual([
    "16-17: asha, riya, aman",
    "30-31: aman",
  ]);
});

test("a friend must be free on every day of the trip", () => {
  expect(readBestDates([...asha, ...riya], 3)).toEqual(["15-17: asha"]);
  expect(readBestDates([...asha, ...riya], 4)).toEqual([]);
});

test("shows up to three different dates, the earliest first", () => {
  const manyDays = markDays("asha", 10, 11, 12, 13, 14, 15, 16, 17, 18, 19);
  expect(readBestDates(manyDays, 2)).toEqual([
    "10-11: asha",
    "12-13: asha",
    "14-15: asha",
  ]);
});

test("finds dates that go into the next month", () => {
  const freeDays = ["2027-01-31", "2027-02-01"].map((day) => ({
    userId: "asha",
    day,
  }));
  expect(findBestDates(freeDays, 2)).toEqual([
    { startDate: "2027-01-31", endDate: "2027-02-01", freeIds: ["asha"] },
  ]);
});

test("nobody has answered", () => {
  expect(findBestDates([], 3)).toEqual([]);
});
