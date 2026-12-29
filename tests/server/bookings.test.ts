import { randomUUID } from "node:crypto";
import {
  addBooking,
  deleteBooking,
  updateBooking,
} from "@/features/bookings/booking-actions";
import { findPaper, getBookings } from "@/features/bookings/booking-queries";
import { maxBookingsPerTrip } from "@/features/bookings/booking-schema";
import { startPaperUpload } from "@/features/bookings/paper-actions";
import { removeDay } from "@/features/plan/day-actions";
import { deleteTrip } from "@/features/trips/trip-actions";
import { db } from "@/lib/db";
import { deleteTripFiles, listFiles, noSpaceLeft, sendFile } from "@/lib/files";
import { maxPapersPerTrip, tooManyPapers } from "@/lib/papers";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  addPeople,
  addTrip,
  finishAfterwards,
  hotel,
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

const pdf = { type: "application/pdf", size: 1000 };
const content = "%PDF-1.4 hotel";
const tripIds: string[] = [];

let trip: SampleTrip;

async function addSampleTrip() {
  const newTrip = await addTrip();
  tripIds.push(newTrip.id);
  return newTrip;
}

async function uploadPaper(tripId = trip.id) {
  const upload = await startPaperUpload(tripId, pdf);
  if ("problem" in upload) throw new Error(upload.problem);

  const file = new Blob([content], { type: pdf.type });
  const { error } = await createAdminClient()
    .storage.from("papers")
    .uploadToSignedUrl(upload.path, upload.token, file);
  if (error) throw error;
  return upload.path;
}

async function makeOld(paper: string) {
  await db.$executeRaw`
    UPDATE storage.objects SET created_at = now() - INTERVAL '2 days'
    WHERE name = ${paper}
  `;
}

async function findNewBooking() {
  const booking = await db.booking.findFirstOrThrow({
    where: { tripId: trip.id, title: "Train" },
  });
  return booking.id;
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

test("a paper is saved and opens again", async () => {
  const paper = await uploadPaper();
  await addBooking(trip.id, { ...hotel, title: "Train", paper });

  const { status, headers } = await sendFile(
    "papers",
    await findPaper(await findNewBooking()),
  );
  expect(status).toBe(302);
  const file = await fetch(headers.get("location")!);
  expect(await file.text()).toBe(content);
});

test("without a paper there is nothing to open", async () => {
  expect((await sendFile("papers", null)).status).toBe(404);
  expect(await findPaper(randomUUID())).toBeNull();
});

test.each(["owner", "helper"] as const)("%s sees bookings", async (person) => {
  logIn(person);
  expect(await getBookings(trip.id)).toHaveLength(1);
  expect(await findPaper(trip.bookings[0].id)).toBe("ticket.pdf");
});

test.each(["viewer", "stranger"] as const)(
  "%s sees no bookings and can't upload",
  async (person) => {
    logIn(person);
    expect(await getBookings(trip.id)).toBeNull();
    expect(await findPaper(trip.bookings[0].id)).toBeNull();
    expect(await startPaperUpload(trip.id, pdf)).not.toHaveProperty("token");
  },
);

test("a new paper replaces the old one, and a deleted booking takes it along", async () => {
  const oldPaper = await uploadPaper();
  await addBooking(trip.id, { ...hotel, title: "Train", paper: oldPaper });
  const id = await findNewBooking();

  const newPaper = await uploadPaper();
  const details = { ...hotel, title: "Train", paper: newPaper };
  await updateBooking(trip.id, id, details);
  await finishAfterwards();
  expect(await listFiles("papers", trip.id)).toEqual([newPaper]);

  await deleteBooking(trip.id, id);
  expect(await listFiles("papers", trip.id)).toEqual([newPaper]);
  await finishAfterwards();
  expect(await listFiles("papers", trip.id)).toEqual([]);
});

test("a form that was open for long doesn't touch a friend's new paper", async () => {
  const train = { ...hotel, title: "Train" };
  await addBooking(trip.id, { ...train, paper: null });
  const id = await findNewBooking();
  const paper = await uploadPaper();
  await updateBooking(trip.id, id, { ...train, paper });

  const newNote = { ...train, note: "Coach B2" };
  expect(await updateBooking(trip.id, id, newNote)).toBeUndefined();
  await finishAfterwards();
  expect(await findPaper(id)).toBe(paper);
  expect(await listFiles("papers", trip.id)).toEqual([paper]);

  await updateBooking(trip.id, id, { ...train, paper: null });
  await finishAfterwards();
  expect(await findPaper(id)).toBeNull();
  expect(await listFiles("papers", trip.id)).toEqual([]);
});

test("a file that no booking uses is deleted after a day", async () => {
  const usedPaper = await uploadPaper();
  await addBooking(trip.id, { ...hotel, paper: usedPaper });
  const unusedPaper = await uploadPaper();
  await makeOld(usedPaper);
  await makeOld(unusedPaper);

  const newPaper = await uploadPaper();
  const papers = await listFiles("papers", trip.id);
  expect(papers.toSorted()).toEqual([usedPaper, newPaper].toSorted());
});

test("a deleted trip takes its papers along", async () => {
  await uploadPaper();
  logIn("owner");
  await deleteTrip(trip.id);
  await finishAfterwards();
  expect(await listFiles("papers", trip.id)).toEqual([]);
});

test("a paper of another trip can't be used", async () => {
  const otherTrip = await addSampleTrip();
  const paper = await uploadPaper(otherTrip.id);

  expect(await addBooking(trip.id, { ...hotel, paper })).toBe(
    "Choose the file again.",
  );
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("a booking of another trip can't be changed", async () => {
  const [{ id }] = trip.bookings;
  const otherTrip = await addSampleTrip();
  const isGone = "This booking was already deleted.";

  expect(await deleteBooking(otherTrip.id, id)).toBe(isGone);
  expect(await updateBooking(otherTrip.id, id, { ...hotel, paper: null })).toBe(
    isGone,
  );
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("a booking of a removed day is for the whole trip", async () => {
  const train = { ...hotel, title: "Train", dayNumber: 2, paper: null };
  await addBooking(trip.id, train);
  await removeDay(trip.id, 2);

  const bookings = await getBookings(trip.id);
  expect(bookings?.map(({ dayNumber }) => dayNumber)).toEqual([0, 0]);
  expect(await addBooking(trip.id, train)).toBe(
    "That day isn't in the trip any more.",
  );
});

test("a trip has room for 50 bookings", async () => {
  await db.booking.createMany({
    data: Array.from({ length: maxBookingsPerTrip - 1 }, () => ({
      ...hotel,
      tripId: trip.id,
      addedById: people.owner,
    })),
  });
  expect(await addBooking(trip.id, { ...hotel, paper: null })).toBe(
    "A trip can have up to 50 bookings.",
  );
});

test("takes no file that is too big or of a wrong kind", async () => {
  const sixMegabytes = 6 * 1024 * 1024;
  expect(
    await startPaperUpload(trip.id, { ...pdf, size: sixMegabytes }),
  ).toEqual({ problem: "This file is too big. It can be up to 5 MB." });
  expect(
    await startPaperUpload(trip.id, { ...pdf, type: "text/html" }),
  ).toEqual({ problem: "Choose a PDF, JPG or PNG file." });
});

test("a trip has room for 20 papers", async () => {
  await db.booking.createMany({
    data: Array.from({ length: maxPapersPerTrip - 1 }, () => ({
      ...hotel,
      paper: "ticket.pdf",
      tripId: trip.id,
      addedById: people.owner,
    })),
  });
  const paper = await uploadPaper();
  const train = { ...hotel, title: "Train" };
  expect(await addBooking(trip.id, { ...train, paper })).toBe(tooManyPapers);

  await addBooking(trip.id, train);
  const id = await findNewBooking();
  expect(await updateBooking(trip.id, id, { ...train, paper })).toBe(
    tooManyPapers,
  );
  const [{ id: hotelId }] = trip.bookings;
  expect(
    await updateBooking(trip.id, hotelId, { ...hotel, paper }),
  ).toBeUndefined();
});

test("takes no new files when the space is used up", async () => {
  const usedSpace = jest.spyOn(db, "$queryRaw");
  usedSpace
    .mockResolvedValueOnce([])
    .mockResolvedValueOnce([{ megabytes: 900 }]);
  expect(await startPaperUpload(trip.id, pdf)).toEqual({
    problem: noSpaceLeft,
  });
  usedSpace.mockRestore();
});
