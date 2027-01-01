import { maxSearchesPerDay } from "@/features/places/search-limit";
import { orderDay, sortDay } from "@/features/plan/order-actions";
import { db } from "@/lib/db";
import { getDriveTimes } from "@/lib/drive-times";
import { maxPlacesToSort } from "@/lib/place-order";
import {
  addPeople,
  addTrip,
  bagaBeach,
  logIn,
  people,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn(), cacheLife: jest.fn() }));
jest.mock("@/features/auth/session");
jest.mock("@/lib/drive-times", () => ({
  ...jest.requireActual("@/lib/drive-times"),
  getDriveTimes: jest.fn(),
}));

const { guessDriveTimes } = jest.requireActual("@/lib/drive-times");
const dayTwo = 2;

let trip: SampleTrip;

async function addPlaces(...places: [longitude: number, time?: string][]) {
  await db.place.createMany({
    data: places.map(([longitude, time = ""], position) => ({
      ...bagaBeach,
      name: String(longitude),
      longitude,
      time,
      dayNumber: dayTwo,
      position,
      tripId: trip.id,
      addedBy: people.owner,
    })),
  });
}

async function readDay() {
  const places = await db.place.findMany({
    where: { tripId: trip.id, dayNumber: dayTwo },
    orderBy: { position: "asc" },
  });
  return places.map(({ id, name }) => ({ id, name }));
}

async function readNames() {
  return (await readDay()).map(({ name }) => name);
}

beforeAll(addPeople);

beforeEach(async () => {
  logIn("owner");
  jest.mocked(getDriveTimes).mockReset().mockImplementation(guessDriveTimes);
  await db.person.update({
    where: { id: people.owner },
    data: { searchCount: 0 },
  });
  trip = await addTrip();
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

test("puts a day in the shortest order, and it can be undone", async () => {
  await addPlaces([70], [75], [71], [74], [72]);
  const oldOrder = (await readDay()).map(({ id }) => id);

  expect(await sortDay(trip.id, dayTwo)).toBeUndefined();
  expect(await readNames()).toEqual(["70", "71", "72", "74", "75"]);

  expect(await orderDay(trip.id, dayTwo, oldOrder)).toBeUndefined();
  expect(await readNames()).toEqual(["70", "75", "71", "74", "72"]);
});

test("a place with a time keeps its position", async () => {
  await addPlaces([70], [75], [71], [74, "13:00"], [72]);
  await sortDay(trip.id, dayTwo);
  expect(await readNames()).toEqual(["70", "71", "72", "74", "75"]);

  await db.place.updateMany({
    where: { tripId: trip.id, name: "75" },
    data: { position: 1, time: "09:00" },
  });
  await db.place.updateMany({
    where: { tripId: trip.id, name: "71" },
    data: { position: 4 },
  });
  await sortDay(trip.id, dayTwo);
  expect((await readNames()).indexOf("75")).toBe(1);
});

test("says when the order is already the best", async () => {
  await addPlaces([70], [71], [72]);
  expect(await sortDay(trip.id, dayTwo)).toBe(
    "Day 2 already has the best order.",
  );
});

test("doesn't save an order when a place came or went", async () => {
  await addPlaces([70], [72], [71]);
  const ids = (await readDay()).map(({ id }) => id);
  const hasChanged = "This day has just changed. Please try again.";

  expect(await orderDay(trip.id, dayTwo, ids.slice(1))).toBe(hasChanged);
  expect(await orderDay(trip.id, dayTwo, [...ids.slice(1), ids[1]])).toBe(
    hasChanged,
  );
  const [strangePlace] = (await addTrip()).places;
  expect(
    await orderDay(trip.id, dayTwo, [...ids.slice(1), strangePlace.id]),
  ).toBe(hasChanged);
  expect(await readNames()).toEqual(["70", "72", "71"]);
});

test("a friend's change while sorting is never lost", async () => {
  await addPlaces([70], [75], [71], [74], [72]);
  const oldDay = await readDay();
  const friendSaves = (data: { time?: string; longitude?: number }) =>
    jest.mocked(getDriveTimes).mockImplementationOnce(async (stops) => {
      await db.place.update({ where: { id: oldDay[1].id }, data });
      return guessDriveTimes(stops);
    });

  for (const change of [{ time: "13:00" }, { longitude: 80 }]) {
    friendSaves(change);
    expect(await sortDay(trip.id, dayTwo)).toBe(
      "This day has just changed. Please try again.",
    );
    expect(await readDay()).toEqual(oldDay);
  }
});

test("a sort counts as many searches as it costs", async () => {
  await addPlaces([70], [75], [71], [74], [72]);
  await sortDay(trip.id, dayTwo);
  const person = await db.person.findUnique({ where: { id: people.owner } });
  expect(person?.searchCount).toBe(13);
});

test("a day with too many places is refused before asking for roads", async () => {
  const places = Array.from({ length: maxPlacesToSort + 1 }, (_, index) => [
    70 + index,
  ]) as [number][];
  await addPlaces(...places);

  expect(await sortDay(trip.id, dayTwo)).toBe(
    "This works with up to 10 places a day.",
  );
  expect(getDriveTimes).not.toHaveBeenCalled();
});

test("works without the road service after too many searches", async () => {
  await addPlaces([70], [72], [71]);
  await db.person.update({
    where: { id: people.owner },
    data: { searchDay: new Date(), searchCount: maxSearchesPerDay },
  });

  await sortDay(trip.id, dayTwo);
  expect(getDriveTimes).not.toHaveBeenCalled();
  expect(await readNames()).toEqual(["70", "71", "72"]);
});
