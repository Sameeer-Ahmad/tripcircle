import { randomUUID } from "node:crypto";
import { findPhotoPath, getPublicPhotos } from "@/features/album/photo-queries";
import { findUserId } from "@/features/auth/session";
import { searchPublicTrips } from "@/features/explore/explore-queries";
import { getTripPlan } from "@/features/plan/plan-queries";
import { copyTrip } from "@/features/public-trips/copy-actions";
import { getPublicTrip } from "@/features/public-trips/public-queries";
import { db } from "@/lib/db";
import { maxTripsPerPerson } from "@/lib/trips";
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

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");

const startDate = new Date("2027-03-05");
const endDate = new Date("2027-03-07");

let trip: SampleTrip;

function makePublic(changes: { isInExplore?: boolean } = {}) {
  return db.trip.update({
    where: { id: trip.id },
    data: { isPublic: true, startDate, endDate, dayCount: 3, ...changes },
  });
}

function findCopies() {
  return db.trip.findMany({
    where: { members: { some: { userId: people.stranger } } },
    include: { places: true, days: true, members: true, photos: true },
  });
}

async function isFound(text: string) {
  const trips = await searchPublicTrips(text);
  return trips.some(({ id }) => id === trip.id);
}

beforeAll(addPeople);

beforeEach(async () => {
  trip = await addTrip();
  const idea = { ...bagaBeach, name: "Secret idea", dayNumber: 0 };
  await db.place.create({
    data: { ...idea, tripId: trip.id, position: 0, addedBy: people.owner },
  });
  await db.tripDay.upsert({
    where: { tripId_dayNumber: { tripId: trip.id, dayNumber: 1 } },
    update: { title: "Beaches" },
    create: { tripId: trip.id, dayNumber: 1, title: "Beaches" },
  });
  logIn("stranger");
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

test("nobody finds a private trip", async () => {
  await db.trip.update({
    where: { id: trip.id },
    data: { isInExplore: true },
  });

  expect(await getPublicTrip(trip.id)).toBeNull();
  expect(await isFound("Baga Beach")).toBe(false);
  expect(await copyTrip(trip.id, "")).toBe("This trip isn't public any more.");
});

test("a made-up address opens no public trip", async () => {
  expect(await getPublicTrip("abc")).toBeNull();
  expect(await getPublicTrip(randomUUID())).toBeNull();
});

test("a public trip shows the plan, but no dates, people or ideas", async () => {
  await makePublic();
  const publicTrip = await getPublicTrip(trip.id);

  expect(publicTrip?.summary).toBe("3 days, 1 place");
  expect(publicTrip?.plan).toMatchObject({
    dates: "No dates yet",
    canEdit: false,
    friends: [],
    invites: [],
    photos: [],
  });
  expect(publicTrip?.plan.places.map(({ name }) => name)).toEqual([
    bagaBeach.name,
  ]);

  const everything = JSON.stringify(publicTrip);
  const secrets = [
    "2027",
    "Secret idea",
    people.owner,
    trip.polls[0].question,
    ...trip.invites.map(({ token }) => token),
  ];
  for (const secret of secrets) expect(everything).not.toContain(secret);
});

test("a shared trip is only in Explore when we put it there", async () => {
  await makePublic();
  expect(await isFound("baga beach")).toBe(false);

  await makePublic({ isInExplore: true });
  expect(await isFound("baga beach")).toBe(true);
  expect(await isFound(" beach  GOA ")).toBe(true);
  expect(await isFound("baga mountain")).toBe(false);
  expect(await isFound("secret idea")).toBe(false);
});

test("a copy has the plan with new dates and belongs to one person", async () => {
  await makePublic();
  expect(await copyTrip(trip.id, "2028-01-10")).toBeUndefined();

  const [copy] = await findCopies();
  expect(copy).toMatchObject({
    name: trip.name,
    isPublic: false,
    dayCount: 3,
    startDate: new Date("2028-01-10"),
    endDate: new Date("2028-01-12"),
    days: [{ dayNumber: 1, title: "Beaches" }],
    places: [{ name: bagaBeach.name, addedBy: people.stranger }],
    members: [{ userId: people.stranger, role: "OWNER" }],
    photos: [],
  });
  expect((await getTripPlan(copy.id))?.invites).toHaveLength(2);
});

test.each(["tomorrow", "9999-12-30"])("%s copies nothing", async (day) => {
  await makePublic();
  expect(await copyTrip(trip.id, day)).toBe("Choose a correct date.");
  expect(await findCopies()).toEqual([]);
});

test("copies count as trips, even all at once", async () => {
  await makePublic();
  const answers = await Promise.all(
    Array.from({ length: maxTripsPerPerson + 2 }, () => copyTrip(trip.id, "")),
  );

  expect(answers.filter(Boolean)).toHaveLength(2);
  expect(await findCopies()).toHaveLength(maxTripsPerPerson);
});

test("without a login, only chosen photos of a public trip open", async () => {
  jest.mocked(findUserId).mockResolvedValue(undefined);
  const [{ id, path }] = trip.photos;

  await db.photo.update({ where: { id }, data: { isPublic: true } });
  expect(await findPhotoPath(id)).toBeNull();
  expect(await getPublicPhotos(trip.id)).toEqual([]);

  await makePublic();
  expect(await findPhotoPath(id)).toBe(path);
  expect(await getPublicPhotos(trip.id)).toEqual([{ id, dayNumber: 0 }]);

  await db.photo.update({ where: { id }, data: { isPublic: false } });
  expect(await findPhotoPath(id)).toBeNull();
  expect(await getPublicPhotos(trip.id)).toEqual([]);
});
