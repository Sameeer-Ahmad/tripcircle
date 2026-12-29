import {
  addPhoto,
  deletePhoto,
  startPhotoUpload,
  updatePhoto,
} from "@/features/album/photo-actions";
import { findPhotoPath } from "@/features/album/photo-queries";
import { removeDay } from "@/features/plan/day-actions";
import { deleteTrip, updateTrip } from "@/features/trips/trip-actions";
import { db } from "@/lib/db";
import { deleteTripFiles, listFiles, noSpaceLeft, sendFile } from "@/lib/files";
import { maxPhotosPerTrip, noDay } from "@/lib/photos";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  addPeople,
  addTrip,
  finishAfterwards,
  logIn,
  makeOld,
  people,
  readTrip,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("next/server", () => ({ after: jest.fn() }));
jest.mock("@/features/auth/session");

const content = "a small photo";
const noDetails = { takenAt: null, latitude: null, longitude: null };
const tripIds: string[] = [];

let trip: SampleTrip;

async function addSampleTrip() {
  const newTrip = await addTrip();
  tripIds.push(newTrip.id);
  return newTrip;
}

async function uploadFile(tripId = trip.id) {
  const upload = await startPhotoUpload(tripId);
  if ("problem" in upload) throw new Error(upload.problem);

  const file = new Blob([content], { type: "image/jpeg" });
  const { error } = await createAdminClient()
    .storage.from("photos")
    .uploadToSignedUrl(upload.path, upload.token, file);
  if (error) throw error;
  return upload.path;
}

async function addNewPhoto(takenAt: string | null = null) {
  const path = await uploadFile();
  await addPhoto(trip.id, { ...noDetails, path, takenAt });
  return db.photo.findFirstOrThrow({ where: { path } });
}

beforeAll(addPeople);

beforeEach(async () => {
  logIn("helper");
  trip = await addSampleTrip();
});

afterEach(removeTrips);

afterAll(async () => {
  for (const id of tripIds) await deleteTripFiles(id);
  await removePeople();
  await db.$disconnect();
});

test("everyone in the trip can open a photo, strangers can't", async () => {
  const { id, path } = await addNewPhoto();

  logIn("viewer");
  const { headers } = await sendFile("photos", await findPhotoPath(id));
  const file = await fetch(headers.get("location")!);
  expect(await file.text()).toBe(content);
  expect(headers.get("vary")).toBe("Cookie");
  expect(path).toContain(trip.id);

  logIn("stranger");
  expect(await findPhotoPath(id)).toBeNull();
});

test.each(["viewer", "stranger"] as const)(
  "%s can't upload photos",
  async (person) => {
    logIn(person);
    expect(await startPhotoUpload(trip.id)).not.toHaveProperty("token");
  },
);

test("a photo goes to the day when it was taken", async () => {
  logIn("owner");
  const dates = { startDate: "2027-03-05", endDate: "2027-03-07" };
  await updateTrip(trip.id, { name: "Goa", ...dates });

  const photo = await addNewPhoto("2027-03-06T10:00:00.000Z");
  expect(photo.dayNumber).toBe(2);
  await updatePhoto(trip.id, photo.id, { dayNumber: 3 });
  expect(await updatePhoto(trip.id, photo.id, { dayNumber: 4 })).toBe(
    "That day isn't in the trip any more.",
  );
});

test("a photo of a removed day has no day", async () => {
  const { id } = await addNewPhoto();
  await updatePhoto(trip.id, id, { dayNumber: 2 });
  await removeDay(trip.id, 2);

  const photo = await db.photo.findUniqueOrThrow({ where: { id } });
  expect(photo.dayNumber).toBe(noDay);
});

test("a deleted photo takes its file along", async () => {
  const { id } = await addNewPhoto();
  await deletePhoto(trip.id, id);
  await finishAfterwards();
  expect(await listFiles("photos", trip.id)).toEqual([]);
});

test("a file that isn't in the album is deleted after a day", async () => {
  const { path } = await addNewPhoto();
  const unusedPath = await uploadFile();
  await makeOld(path);
  await makeOld(unusedPath);

  const newPath = await uploadFile();
  const paths = await listFiles("photos", trip.id);
  expect(paths.toSorted()).toEqual([path, newPath].toSorted());
});

test("a deleted trip takes its photos along", async () => {
  await addNewPhoto();
  logIn("owner");
  await deleteTrip(trip.id);
  await finishAfterwards();
  expect(await listFiles("photos", trip.id)).toEqual([]);
});

test("photos of another trip can't be used or changed", async () => {
  const otherTrip = await addSampleTrip();
  const path = await uploadFile(otherTrip.id);
  const [{ id }] = otherTrip.photos;
  const isGone = "This photo was already deleted.";

  expect(await addPhoto(trip.id, { ...noDetails, path })).toBe(
    "Choose the photo again.",
  );
  expect(await updatePhoto(trip.id, id, { dayNumber: 1 })).toBe(isGone);
  expect(await deletePhoto(trip.id, id)).toBe(isGone);
  expect(await readTrip(trip.id)).toEqual(trip);
  expect(await readTrip(otherTrip.id)).toEqual(otherTrip);
});

test("a trip has room for 100 photos", async () => {
  const path = await uploadFile();
  await db.photo.createMany({
    data: Array.from({ length: maxPhotosPerTrip - 1 }, () => ({
      tripId: trip.id,
      path: "photo.jpg",
      dayNumber: noDay,
      addedById: people.owner,
    })),
  });

  const problem = "A trip can have up to 100 photos.";
  expect(await addPhoto(trip.id, { ...noDetails, path })).toBe(problem);
  expect(await startPhotoUpload(trip.id)).toEqual({ problem });
});

test("takes no new photos when the space is used up", async () => {
  const usedSpace = jest.spyOn(db, "$queryRaw");
  usedSpace
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ megabytes: 900 }]);
  expect(await startPhotoUpload(trip.id)).toEqual({ problem: noSpaceLeft });
  usedSpace.mockRestore();
});
