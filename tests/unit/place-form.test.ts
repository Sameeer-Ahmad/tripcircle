import { placeSchema } from "@/features/places/place-schema";

const place = {
  name: "Baga Beach",
  address: "North Goa",
  kind: "beach",
  dayNumber: 1,
  time: "09:30",
  note: "",
  latitude: 15.5,
  longitude: 73.7,
};

test("a place never takes fields it doesn't know", () => {
  expect(placeSchema.parse({ ...place, tripId: "other" })).toEqual(place);
});

test.each([
  { time: "25:00" },
  { latitude: 91 },
  { kind: "x" },
  { name: " " },
  { dayNumber: -1 },
  { note: "a".repeat(301) },
])("refuses a place with %j", (wrongPart) => {
  const result = placeSchema.safeParse({ ...place, ...wrongPart });
  expect(result.success).toBe(false);
});
