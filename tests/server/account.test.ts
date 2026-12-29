import { addPhoto, startPhotoUpload } from "@/features/album/photo-actions";
import { addMe } from "@/features/auth/add-me";
import { hasAccount } from "@/features/auth/session";
import { saveMyName } from "@/features/friends/friend-actions";
import { deleteAccount } from "@/features/profile/account-actions";
import { deletePersonFiles } from "@/features/profile/person-files";
import { getProfile } from "@/features/profile/profile-queries";
import { db } from "@/lib/db";
import { listFiles } from "@/lib/files";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  addPeople,
  addTrip,
  hotel,
  logIn,
  people,
  readTrip,
  removePeople,
  removeTrips,
  type PersonKind,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");
jest.mock("@/features/profile/person-files", () => {
  const files = jest.requireActual("@/features/profile/person-files");
  return { deletePersonFiles: jest.fn(files.deletePersonFiles) };
});

const { auth, storage } = createAdminClient();

let trip: SampleTrip;

async function addLogin(person: PersonKind) {
  const { error } = await auth.admin.createUser({
    id: people[person],
    email: `ztest-${people[person]}@example.com`,
    email_confirm: true,
  });
  if (error) throw error;
}

async function hasLogin(person: PersonKind) {
  const { data } = await auth.admin.getUserById(people[person]);
  return data.user !== null;
}

async function countLogEntries(person: PersonKind) {
  const [{ entries }] = await db.$queryRaw<{ entries: number }[]>`
    SELECT count(*)::int AS entries FROM auth.audit_log_entries
    WHERE payload::text LIKE ${`%${people[person]}%`}
  `;
  return entries;
}

function readNews(tripId: string) {
  return db.$queryRaw<{ text: string }[]>`
    SELECT payload->>'text' AS text FROM realtime.messages
    WHERE topic = ${`trip:${tripId}`}
  `;
}

async function uploadPhoto() {
  const upload = await startPhotoUpload(trip.id);
  if ("problem" in upload) throw new Error(upload.problem);

  const { path, token } = upload;
  const file = new Blob(["a photo"], { type: "image/jpeg" });
  await storage.from("photos").uploadToSignedUrl(path, token, file);
  await addPhoto(trip.id, {
    path,
    takenAt: null,
    latitude: null,
    longitude: null,
  });
}

beforeEach(async () => {
  await addPeople();
  trip = await addTrip();
});

afterEach(async () => {
  await removeTrips();
  await removePeople();
});

afterAll(() => db.$disconnect());

test("a new name is saved without spaces around it", async () => {
  logIn("helper");
  expect(await saveMyName("  Asha Rao ")).toBeUndefined();
  expect((await getProfile()).name).toBe("Asha Rao");
  expect(await readNews(trip.id)).toEqual([{ text: "" }]);
});

test("a deleted person doesn't come back from another open device", async () => {
  await removeTrips();
  await removePeople();
  logIn("helper");
  jest.mocked(hasAccount).mockResolvedValue(false);

  await expect(addMe()).rejects.toThrow("NEXT_REDIRECT");
  const person = { where: { id: people.helper } };
  expect(await db.person.findUnique(person)).toBeNull();
});

test("the account stays if its files can't be deleted", async () => {
  await addLogin("owner");
  logIn("owner");
  jest.mocked(deletePersonFiles).mockRejectedValueOnce(new Error("no storage"));

  await expect(deleteAccount()).rejects.toThrow("no storage");
  expect(await readTrip(trip.id)).toEqual(trip);
  expect(await hasLogin("owner")).toBe(true);

  await deleteAccount();
  expect(await hasLogin("owner")).toBe(false);
});

test.each(["", "   ", "a".repeat(200)])(
  "refuses the name “%s”",
  async (name) => {
    logIn("helper");
    const { name: oldName } = await getProfile();
    expect(await saveMyName(name)).toEqual(expect.any(String));
    expect((await getProfile()).name).toBe(oldName);
  },
);

test("a deleted friend takes only their own things along", async () => {
  await addLogin("helper");
  logIn("helper");
  await uploadPhoto();
  await db.packingItem.update({
    where: { id: trip.packing[0].id },
    data: { broughtById: people.helper },
  });
  await db.place.updateMany({
    where: { tripId: trip.id },
    data: { addedBy: people.helper },
  });
  await db.booking.create({
    data: { ...hotel, tripId: trip.id, addedById: people.helper },
  });
  const [{ id: pollId, options }] = trip.polls;
  await db.vote.createMany({
    data: [people.helper, people.owner].map((userId) => ({
      pollId,
      userId,
      optionId: options[0].id,
    })),
  });
  expect(await countLogEntries("helper")).toBeGreaterThan(0);
  await deleteAccount();

  const { members, photos, bookings, packing, places } = (await readTrip(
    trip.id,
  ))!;
  const stillThere = members.map(({ userId }) => userId);
  expect(stillThere).not.toContain(people.helper);
  expect(stillThere).toContain(people.owner);
  expect(photos).toEqual(trip.photos);
  expect(bookings).toEqual(trip.bookings);
  expect(await db.vote.findMany({ where: { pollId } })).toMatchObject([
    { userId: people.owner },
  ]);
  expect(await listFiles("photos", trip.id)).toEqual([]);
  expect(packing[0].broughtById).toBeNull();
  expect(places).toHaveLength(trip.places.length);
  expect(await hasLogin("helper")).toBe(false);
  expect(await countLogEntries("helper")).toBe(0);
});

test("a trip that the person had left hears about it too", async () => {
  await addLogin("helper");
  logIn("helper");
  await uploadPhoto();
  await db.tripMember.deleteMany({ where: { userId: people.helper } });
  const oldNews = await readNews(trip.id);
  await deleteAccount();

  expect((await readTrip(trip.id))!.photos).toEqual(trip.photos);
  expect(await readNews(trip.id)).toHaveLength(oldNews.length + 1);
});

test("a deleted owner takes the whole trip along, but no other trip", async () => {
  const otherTrip = await addTrip();
  await db.tripMember.deleteMany({
    where: { tripId: otherTrip.id, userId: people.owner },
  });
  await addLogin("owner");
  logIn("owner");
  await uploadPhoto();
  await deleteAccount();

  expect(await readTrip(trip.id)).toBeNull();
  expect(await listFiles("photos", trip.id)).toEqual([]);
  expect(await readTrip(otherTrip.id)).not.toBeNull();
  expect(await hasLogin("owner")).toBe(false);
});
