import { DriveText } from "@/features/plan/drive-text";
import { TripFacts } from "@/features/plan/trip-facts";
import type { DayRoute } from "@/features/plan/plan-queries";
import { renderInTrip } from "./render-in-trip";

const stops: DayRoute["stops"] = [
  [77, 34],
  [77, 35],
  [78, 33],
];
const road = { kilometres: 14, minutes: 17, line: [] };

function readTexts(roads: DayRoute["roads"]) {
  const dayRoutes = [{ dayNumber: 1, stops, roads }];
  const { container } = renderInTrip(
    <>
      <DriveText dayNumber={1} />|<TripFacts />
    </>,
    { dayRoutes },
  );
  return container.textContent?.split("|");
}

test("adds up the roads of a day and of the trip", () => {
  expect(readTexts([road, road])).toEqual([
    "28 km, 34 min by car",
    "0 days, 0 places, 28 km, 34 min of driving",
  ]);
});

test("says when a road is missing in the total", () => {
  expect(readTexts([road, null])).toEqual([
    "at least 14 km, 17 min by car",
    "0 days, 0 places, at least 14 km, 17 min of driving",
  ]);
});

test("tells no road from roads that didn't load", () => {
  expect(readTexts([null, null])?.[0]).toBe("No road found");
  expect(readTexts(undefined)?.[0]).toBe("The driving time didn't load");
});
