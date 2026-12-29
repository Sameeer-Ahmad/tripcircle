import { getDayDropId, getMove } from "@/features/plan/drop-target";

const places = [
  { id: "a", dayNumber: 1 },
  { id: "b", dayNumber: 1 },
  { id: "c", dayNumber: 2 },
];

test("dropping on a place takes its spot", () => {
  expect(getMove(places, "a", "b")).toEqual({
    placeId: "a",
    dayNumber: 1,
    index: 1,
  });
});

test("dropping on a day puts the place at its end", () => {
  expect(getMove(places, "c", getDayDropId(1))).toEqual({
    placeId: "c",
    dayNumber: 1,
    index: 2,
  });
});

test("dropping a place on itself changes nothing", () => {
  expect(getMove(places, "a", "a")).toBeUndefined();
});
