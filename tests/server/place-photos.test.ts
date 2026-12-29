import { after } from "next/server";
import { addMissingPhotos } from "@/features/places/add-missing-photos";
import { addPlace } from "@/features/places/place-actions";
import { copyTrip } from "@/features/public-trips/copy-actions";
import { db } from "@/lib/db";
import { findPlacePhoto } from "@/lib/place-photos";
import { addPeople, addTrip, logIn, people, removePeople } from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");
jest.mock("@/lib/place-photos");
jest.mock("next/server", () => ({ after: jest.fn() }));

const photo = {
  url: "https://thumb.wikimedia.org/permission-test.jpg",
  page: "https://commons.wikimedia.org/wiki/File:Permission-test.jpg",
  author: "Asha",
  license: "CC BY 4.0",
  licenseUrl: null,
};

const fort = {
  name: "Chapora Fort",
  address: "Goa",
  kind: "sight" as const,
  latitude: 15.6,
  longitude: 73.7,
  dayNumber: 1,
  time: "",
  note: "",
};

const tripsOfTestPeople = {
  members: { some: { userId: { in: Object.values(people) } } },
};

beforeAll(addPeople);
beforeEach(() => {
  jest.mocked(findPlacePhoto).mockReset();
  jest.mocked(after).mockClear();
});
afterEach(async () => {
  await db.trip.deleteMany({ where: tripsOfTestPeople });
});
afterAll(async () => {
  await db.placePhoto.deleteMany({ where: { url: photo.url } });
  await removePeople();
  await db.$disconnect();
});

async function finishWaitingWork() {
  const [work] = jest.mocked(after).mock.lastCall!;
  await (work as () => Promise<void>)();
}

async function waitTwoMinutes(tripId: string) {
  await db.place.updateMany({
    where: { tripId, nextPhotoSearch: { not: null } },
    data: { nextPhotoSearch: new Date(0) },
  });
}

function countPhotos(tripId: string) {
  return db.place.count({ where: { tripId, photoUrl: photo.url } });
}

test("a place that wasn't added gets no photo", async () => {
  const { id } = await addTrip();
  logIn("viewer");
  expect(await addPlace(id, fort)).toBeDefined();
  expect(after).not.toHaveBeenCalled();
});

test("a new place keeps its photo, also in a copy of the trip", async () => {
  jest.mocked(findPlacePhoto).mockResolvedValue(photo);
  const { id } = await addTrip();

  logIn("owner");
  expect(await addPlace(id, fort)).toBeUndefined();
  await finishWaitingWork();
  await db.trip.update({ where: { id }, data: { isPublic: true } });

  logIn("stranger");
  expect(await copyTrip(id, "")).toBeUndefined();

  const places = await db.place.findMany({
    where: { name: fort.name, photoUrl: photo.url },
  });
  expect(places).toHaveLength(2);
});

test("searches again later if Wikipedia didn't answer", async () => {
  jest.spyOn(console, "warn").mockImplementation();
  jest.mocked(findPlacePhoto).mockRejectedValueOnce(new Error("too busy"));
  const { id } = await addTrip();

  await addMissingPhotos(id);
  await addMissingPhotos(id);
  expect(findPlacePhoto).toHaveBeenCalledTimes(1);
  expect(await countPhotos(id)).toBe(0);

  await waitTwoMinutes(id);
  jest.mocked(findPlacePhoto).mockResolvedValue(photo);
  await addMissingPhotos(id);
  expect(await countPhotos(id)).toBe(1);
});

test("only one search runs in a trip, and it takes new places along", async () => {
  const { id } = await addTrip();
  let isFirst = true;
  jest.mocked(findPlacePhoto).mockImplementation(async () => {
    if (isFirst) {
      isFirst = false;
      await addMissingPhotos(id);
      expect(findPlacePhoto).toHaveBeenCalledTimes(1);
      logIn("owner");
      await addPlace(id, fort);
    }
    return photo;
  });

  await addMissingPhotos(id);
  expect(findPlacePhoto).toHaveBeenCalledTimes(2);
  expect(await countPhotos(id)).toBe(2);
});

test("doesn't ask again about a place without a photo", async () => {
  jest.mocked(findPlacePhoto).mockResolvedValue(null);
  const { id } = await addTrip();

  await addMissingPhotos(id);
  await waitTwoMinutes(id);
  await addMissingPhotos(id);
  expect(findPlacePhoto).toHaveBeenCalledTimes(1);
});

test("friends get the photo without a message on their screen", async () => {
  jest.mocked(findPlacePhoto).mockResolvedValue(photo);
  const { id } = await addTrip();
  await addMissingPhotos(id);

  const messages = await db.$queryRaw<{ text: string }[]>`
    SELECT payload ->> 'text' AS text FROM realtime.messages
    WHERE topic = ${`trip:${id}`}
  `;
  expect(messages).toEqual([{ text: "" }]);
});
