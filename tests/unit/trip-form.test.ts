import { tripSchema } from "@/features/trips/trip-schema";

test.each([
  ["", "", undefined],
  ["2027-01-01", "2027-01-30", undefined],
  ["2027-01-01", "2027-01-31", "A trip can have up to 30 days."],
  ["2027-01-02", "2027-01-01", "The last day is before the first day."],
  ["", "2027-01-01", "Choose the first day too."],
  ["2027-02-30", "", "Choose a correct date."],
])("trip from '%s' to '%s'", (startDate, endDate, problem) => {
  const result = tripSchema.safeParse({ name: "Goa", startDate, endDate });
  expect(result.error?.issues[0].message).toBe(problem);
});

test.each([
  ["   ", "Give your trip a name."],
  ["a".repeat(61), "Use a shorter name."],
])("refuses the name '%s'", (name, problem) => {
  const result = tripSchema.safeParse({ name, startDate: "", endDate: "" });
  expect(result.error?.issues[0].message).toBe(problem);
});
