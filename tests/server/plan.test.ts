import { randomUUID } from "node:crypto";
import {
  addPlace,
  movePin,
  movePlace,
  updatePlace,
} from "@/features/places/place-actions";
import { maxPlacesPerTrip } from "@/features/places/place-schema";
import { countSearch, maxSearchesPerDay } from "@/features/places/search-limit";
import { addDay, removeDay, renameDay } from "@/features/plan/day-actions";
import { getTripPlan, getTripWeather } from "@/features/plan/plan-queries";
import { updateTrip } from "@/features/trips/trip-actions";
import { getMyTrips } from "@/features/trips/trip-queries";
import { db } from "@/lib/db";
import { getWeather } from "@/lib/weather";
import {
  addPeople,
  addTrip,
  bagaBeach,
  logIn,
  people,
  readTrip,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("next/server", () => ({ after: jest.fn() }));
jest.mock("@/features/auth/session");
jest.mock("@/lib/weather", () => ({
  ...jest.requireActual("@/lib/weather"),
  getWeather: jest.fn(),
}));

let trip: SampleTrip;

function add(name: string, dayNumber: number) {
  return addPlace(trip.id, { ...bagaBeach, name, dayNumber });
}

async function readPlaces() {
  const { places } = (await readTrip(trip.id))!;
  return places.map(({ name, dayNumber }) => `${dayNumber} ${name}`);
}

async function findPlaceId(name: string) {
  const place = await db.place.findFirstOrThrow({
    where: { tripId: trip.id, name },
  });
  return place.id;
}

function openConnections(count: number) {
  return Promise.all(
    Array.from(
      { length: count },
      () => db.$queryRaw`SELECT 1 FROM pg_sleep(0.1)`,
    ),
  );
}

beforeAll(addPeople);

beforeEach(async () => {
  logIn("owner");
  trip = await addTrip();
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

test("a new place goes to the end of its day", async () => {
  await add("Fort", 1);
  await add("Market", 2);
  expect(await readPlaces()).toEqual(["1 Baga Beach", "1 Fort", "2 Market"]);
});

test("a place moves inside its day and to another day", async () => {
  await add("Fort", 1);
  await add("Market", 2);
  const placeId = await findPlaceId("Fort");

  await movePlace(trip.id, { placeId, dayNumber: 1, index: 0 });
  expect(await readPlaces()).toEqual(["1 Fort", "1 Baga Beach", "2 Market"]);
  await movePlace(trip.id, { placeId, dayNumber: 2, index: 0 });
  expect(await readPlaces()).toEqual(["1 Baga Beach", "2 Fort", "2 Market"]);
});

test("a new day in the form puts the place at the end of that day", async () => {
  await add("Market", 2);
  const placeId = await findPlaceId("Baga Beach");

  await updatePlace(trip.id, placeId, { ...bagaBeach, dayNumber: 2 });
  expect(await readPlaces()).toEqual(["2 Market", "2 Baga Beach"]);
});

test("changing a place in an old open page doesn't move its pin back", async () => {
  const placeId = trip.places[0].id;
  await movePin(trip.id, placeId, { latitude: 15.6, longitude: 73.8 });
  await updatePlace(trip.id, placeId, { ...bagaBeach, note: "Go early" });

  expect((await readTrip(trip.id))!.places[0]).toMatchObject({
    note: "Go early",
    latitude: 15.6,
    longitude: 73.8,
  });
});

test("many moves at once keep every place exactly once", async () => {
  for (const name of ["Fort", "Market", "Church"]) await add(name, 1);
  const { places } = (await readTrip(trip.id))!;
  await openConnections(places.length);

  await Promise.all(
    places.map(({ id }) =>
      movePlace(trip.id, { placeId: id, dayNumber: 2, index: 0 }),
    ),
  );
  const saved = await db.place.findMany({ where: { tripId: trip.id } });
  expect(saved.map(({ position }) => position).toSorted()).toEqual([
    0, 1, 2, 3,
  ]);
});

test("a shorter trip keeps the places of removed days as ideas", async () => {
  await add("Museum", 0);
  await add("Market", 2);
  await renameDay(trip.id, 2, "Shopping");

  await removeDay(trip.id, 2);
  expect(await readPlaces()).toEqual(["0 Museum", "0 Market", "1 Baga Beach"]);
  expect((await readTrip(trip.id))?.days).toEqual([]);
  expect((await getMyTrips()).otherTrips[0].placeCount).toBe(1);
});

test("new dates also keep the places of removed days", async () => {
  await add("Market", 2);
  const oneDay = { startDate: "2030-01-08", endDate: "2030-01-08" };

  await updateTrip(trip.id, { name: "Goa", ...oneDay });
  expect(await readPlaces()).toEqual(["0 Market", "1 Baga Beach"]);
});

test("the dates decide how many days a trip has", async () => {
  const fiveDays = { startDate: "2030-01-08", endDate: "2030-01-12" };
  await updateTrip(trip.id, { name: "Goa", ...fiveDays });

  const datesDecide = "The dates of the trip decide how many days it has.";
  expect(await addDay(trip.id)).toBe(datesDecide);
  expect(await removeDay(trip.id, 5)).toBe(datesDecide);
  expect((await readTrip(trip.id))?.dayCount).toBe(5);
});

test("a trip has 1 to 30 days", async () => {
  const outOfRange = "A trip can have 1 to 30 days.";

  await db.trip.update({ where: { id: trip.id }, data: { dayCount: 30 } });
  expect(await addDay(trip.id)).toBe(outOfRange);
  await db.trip.update({ where: { id: trip.id }, data: { dayCount: 1 } });
  expect(await removeDay(trip.id, 1)).toBe(outOfRange);
});

test("an old screen can't remove days that were added later", async () => {
  for (let day = 3; day <= 5; day++) await addDay(trip.id);
  await renameDay(trip.id, 5, "Palace");
  await add("Mysore Palace", 5);

  expect(await removeDay(trip.id, 2)).toBe(
    "The days have just changed. Please look again.",
  );
  expect(await addDay(trip.id)).toBeUndefined();

  const saved = await readTrip(trip.id);
  expect(saved).toMatchObject({
    dayCount: 6,
    days: [{ dayNumber: 5, title: "Palace" }],
  });
  expect(await readPlaces()).toContain("5 Mysore Palace");
});

test("nothing can go to a day that isn't there", async () => {
  const placeId = trip.places[0].id;
  const isGone = "That day isn't in the trip any more.";

  expect(await add("Fort", 3)).toBe(isGone);
  expect(
    await updatePlace(trip.id, placeId, { ...bagaBeach, dayNumber: 3 }),
  ).toBe(isGone);
  expect(await movePlace(trip.id, { placeId, dayNumber: 3, index: 0 })).toBe(
    isGone,
  );
  expect(await renameDay(trip.id, 3, "Beaches")).toBe(isGone);
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("a trip takes 100 places, even all at once", async () => {
  const places = Array.from({ length: maxPlacesPerTrip - 3 }, (_, index) => ({
    ...bagaBeach,
    tripId: trip.id,
    position: index + 1,
    addedBy: people.owner,
  }));
  await db.place.createMany({ data: places });

  const answers = await Promise.all(
    ["A", "B", "C", "D"].map((name) => add(name, 1)),
  );
  const tooMany = "A trip can have up to 100 places.";
  expect(answers.filter((answer) => answer === tooMany)).toHaveLength(2);
  expect((await readTrip(trip.id))?.places).toHaveLength(maxPlacesPerTrip);
});

test("stops the searches of one person until the next day", async () => {
  const setSearches = (searchDay: Date, searchCount: number) =>
    db.person.update({
      where: { id: people.owner },
      data: { searchDay, searchCount },
    });

  await setSearches(new Date(), maxSearchesPerDay - 1);
  expect(await countSearch(people.owner)).toEqual({ canSearch: true });
  expect(await countSearch(people.owner)).toEqual({ canSearch: false });
  expect(await countSearch(people.helper)).toEqual({ canSearch: true });

  const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
  await setSearches(yesterday, maxSearchesPerDay);
  expect(await countSearch(people.owner)).toEqual({ canSearch: true });
});

test("somebody without a trip can't search", async () => {
  expect(await countSearch(randomUUID())).toEqual({ canSearch: false });
});

test("asks for the weather at the first place of each day", async () => {
  const sunny = { sky: "sunny", low: 21, high: 31, isLastYear: false } as const;
  jest.mocked(getWeather).mockReset().mockResolvedValue(sunny);
  const readWeather = async () => getTripWeather((await getTripPlan(trip.id))!);

  expect(await readWeather()).toEqual([undefined, undefined]);
  expect(getWeather).not.toHaveBeenCalled();

  await db.trip.update({
    where: { id: trip.id },
    data: { startDate: new Date("2027-12-31") },
  });
  expect(await readWeather()).toEqual([sunny, undefined]);
  expect(getWeather).toHaveBeenCalledTimes(1);
  expect(getWeather).toHaveBeenCalledWith(
    expect.objectContaining({ name: "Baga Beach" }),
    new Date("2027-12-31"),
  );
});
