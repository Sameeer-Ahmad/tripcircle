import { saveFreeDays } from "@/features/free-days/free-day-actions";
import { getFreeDays } from "@/features/free-days/free-day-queries";
import { changeRole, removeFriend } from "@/features/friends/friend-actions";
import { updateTrip } from "@/features/trips/trip-actions";
import { getMyTrips } from "@/features/trips/trip-queries";
import { addDays, getToday, toDateInput } from "@/lib/dates";
import { db } from "@/lib/db";
import {
  addPeople,
  addTrip,
  logIn,
  people,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");

let trip: SampleTrip;

function getDay(daysFromToday: number) {
  return toDateInput(addDays(getToday(), daysFromToday));
}

async function readTodos() {
  const { nextTrip, otherTrips } = await getMyTrips();
  return (nextTrip ?? otherTrips[0]).todos.map(({ text }) => text);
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

test("saving again replaces the old days", async () => {
  await saveFreeDays(trip.id, [getDay(3), getDay(4)]);
  await saveFreeDays(trip.id, [getDay(5), getDay(4), getDay(4)]);

  expect(await getFreeDays(trip.id)).toEqual([
    { userId: people.owner, day: getDay(4) },
    { userId: people.owner, day: getDay(5) },
  ]);
});

test("one friend doesn't change the days of another", async () => {
  await saveFreeDays(trip.id, [getDay(3)]);
  logIn("helper");
  await saveFreeDays(trip.id, [getDay(4)]);
  await saveFreeDays(trip.id, []);

  expect(await getFreeDays(trip.id)).toEqual([
    { userId: people.owner, day: getDay(3) },
  ]);
});

test("keeps only days from today up to one year ahead", async () => {
  await saveFreeDays(trip.id, [getDay(-1), getDay(0), getDay(400)]);

  expect(await getFreeDays(trip.id)).toEqual([
    { userId: people.owner, day: getDay(0) },
  ]);
});

test("refuses something that isn't a date", async () => {
  await expect(saveFreeDays(trip.id, ["tomorrow"])).rejects.toThrow();
});

test("days that are over don't count any more", async () => {
  await db.freeDay.create({
    data: {
      tripId: trip.id,
      userId: people.owner,
      day: addDays(getToday(), -1),
    },
  });

  expect(await getFreeDays(trip.id)).toEqual([]);
});

test("the days of a friend go away with the friend", async () => {
  logIn("helper");
  await saveFreeDays(trip.id, [getDay(3)]);

  logIn("owner");
  await removeFriend(trip.id, people.helper);
  expect(await db.freeDay.count({ where: { tripId: trip.id } })).toBe(0);
});

test("a friend who only looks doesn't count, but sees the days", async () => {
  await saveFreeDays(trip.id, [getDay(3)]);
  logIn("helper");
  await saveFreeDays(trip.id, [getDay(3)]);

  logIn("owner");
  await changeRole(trip.id, people.helper, "VIEWER");
  logIn("helper");
  expect(await getFreeDays(trip.id)).toEqual([
    { userId: people.owner, day: getDay(3) },
  ]);
});

test("a stranger sees no days", async () => {
  await saveFreeDays(trip.id, [getDay(3)]);
  logIn("stranger");
  expect(await getFreeDays(trip.id)).toEqual([]);
});

test("My trips asks for your days when a friend has answered", async () => {
  const question = "Mark your free days";
  expect(await readTodos()).not.toContain(question);

  logIn("helper");
  await saveFreeDays(trip.id, [getDay(3)]);
  expect(await readTodos()).not.toContain(question);

  logIn("owner");
  expect(await readTodos()).toContain(question);
  const dates = { startDate: getDay(3), endDate: getDay(4) };
  await updateTrip(trip.id, { name: "Goa", ...dates });
  expect(await readTodos()).not.toContain(question);
});

test("My trips doesn't ask because of a friend who only looks", async () => {
  logIn("helper");
  await saveFreeDays(trip.id, [getDay(3)]);
  logIn("owner");
  await changeRole(trip.id, people.helper, "VIEWER");

  expect(await readTodos()).not.toContain("Mark your free days");
});
