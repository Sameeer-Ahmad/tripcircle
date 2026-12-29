import { groupNearbyPins } from "@/lib/pin-groups";
import {
  formatDrive,
  formatDriveTotal,
  formatDriveTime,
  getDistanceInKm,
  simplifyLine,
  type Point,
} from "@/lib/route-line";
import { getRoadTo, getRouteStops } from "@/lib/route-stops";

const delhi: Point = [77.2295, 28.6129];
const murthal: Point = [77.0895, 29.0396];

const places = [
  { dayNumber: 0, latitude: 9, longitude: 90 },
  { dayNumber: 1, latitude: 1, longitude: 10 },
  { dayNumber: 1, latitude: 2, longitude: 20 },
  { dayNumber: 3, latitude: 3, longitude: 30 },
];

test("a day starts at the last place of the day before", () => {
  expect(getRouteStops(places, 3)).toEqual([
    [20, 2],
    [30, 3],
  ]);
});

test("a day without places has no road", () => {
  expect(getRouteStops(places, 2)).toEqual([]);
});

describe("the drive to a place", () => {
  const hotel = { id: "hotel", dayNumber: 1, latitude: 1, longitude: 10 };
  const fort = { id: "fort", dayNumber: 2, latitude: 2, longitude: 20 };
  const beach = { id: "beach", dayNumber: 2, latitude: 3, longitude: 30 };
  const market = { id: "market", dayNumber: 2, latitude: 4, longitude: 40 };
  const route = {
    stops: getRouteStops([hotel, fort, beach], 2),
    roads: ["hotel to fort", "fort to beach"],
  };

  test("starts at the place before it", () => {
    const trip = [hotel, fort, beach];
    expect(getRoadTo(fort, trip, route)).toBe("hotel to fort");
    expect(getRoadTo(beach, trip, route)).toBe("fort to beach");
  });

  test("waits for the new road when a place is new or moved", () => {
    const longerTrip = [hotel, fort, beach, market];
    expect(getRoadTo(beach, longerTrip, route)).toBe("fort to beach");
    expect(getRoadTo(market, longerTrip, route)).toBeUndefined();

    const newOrder = [hotel, beach, fort];
    expect(getRoadTo(beach, newOrder, route)).toBeUndefined();
    expect(getRoadTo(fort, newOrder, route)).toBeUndefined();
  });

  test("is empty for the first place and without a road", () => {
    expect(getRoadTo(fort, [fort, beach], route)).toBeUndefined();
    expect(getRoadTo(fort, [fort], { stops: [] })).toBeUndefined();
  });
});

test("measures a distance on the map", () => {
  expect(getDistanceInKm(delhi, murthal)).toBeCloseTo(49.4, 0);
});

test("shows how long a drive is", () => {
  expect(formatDriveTime(59)).toBe("59 min");
  expect(formatDriveTime(60)).toBe("1 h");
  expect(formatDrive({ kilometres: 340, minutes: 290 })).toBe(
    "340 km, 4 h 50 min",
  );
});

test("a total says when a road is missing", () => {
  const drive = { kilometres: 1.4, minutes: 3.4 };
  expect(formatDriveTotal([drive, drive])).toBe("3 km, 7 min");
  expect(formatDriveTotal([drive, null])).toBe("at least 1 km, 3 min");
});

test("a line keeps its corners and loses the points between them", () => {
  const corner: Point = [77.5, 28];
  const line: Point[] = [[77, 28], [77.2, 28.00001], corner, [77.5, 28.5]];
  expect(simplifyLine(line)).toEqual([line[0], corner, line[3]]);
});

test("a line with one place only stays as it is", () => {
  expect(simplifyLine([delhi])).toEqual([delhi]);
  expect(simplifyLine([delhi, delhi])).toEqual([delhi, delhi]);
});

test("puts pins that are close to each other in one group", () => {
  const pins = [1, 2, 50, 51, 200];
  const groups = groupNearbyPins(pins, (x) => ({ x, y: 0 }), 40);

  expect(groups).toEqual([[1, 2], [50, 51], [200]]);
});
