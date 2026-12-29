import { setTimeout as sleep } from "node:timers/promises";
import { leaveTrip, removeFriend } from "@/features/friends/friend-actions";
import {
  addPackingItem,
  deletePackingItem,
  tickPackingItem,
  updatePackingItem,
} from "@/features/packing/packing-actions";
import { getPackingItems } from "@/features/packing/packing-queries";
import { maxItemsPerTrip } from "@/features/packing/packing-schema";
import { getMyTrips } from "@/features/trips/trip-queries";
import { db } from "@/lib/db";
import {
  addPeople,
  addTrip,
  logIn,
  people,
  readTrip,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");

let trip: SampleTrip;
let speakerId: string;

async function readItem() {
  const [{ broughtById, tickedIds }] = await getPackingItems(trip.id);
  return { broughtById, tickedIds: tickedIds.toSorted() };
}

async function readTodos() {
  const { otherTrips } = await getMyTrips();
  const packing = otherTrips[0].todos.find(({ path }) => path === "packing");
  return packing?.text;
}

function giveTo(broughtById: string | null) {
  return updatePackingItem(trip.id, speakerId, {
    text: "Speaker",
    broughtById,
  });
}

beforeAll(addPeople);

beforeEach(async () => {
  logIn("owner");
  trip = await addTrip();
  speakerId = trip.packing[0].id;
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

test("everyone ticks for themselves when everyone brings a thing", async () => {
  await tickPackingItem(trip.id, speakerId, true);
  logIn("helper");
  await tickPackingItem(trip.id, speakerId, true);
  const both = [people.owner, people.helper].toSorted();
  expect((await readItem()).tickedIds).toEqual(both);

  await tickPackingItem(trip.id, speakerId, false);
  expect((await readItem()).tickedIds).toEqual([people.owner]);
});

test("a tick counts for the friend who brings the thing", async () => {
  await giveTo(people.helper);
  await tickPackingItem(trip.id, speakerId, true);
  expect((await readItem()).tickedIds).toEqual([people.helper]);
});

test("ticking twice at once counts once", async () => {
  await Promise.all([
    tickPackingItem(trip.id, speakerId, true),
    tickPackingItem(trip.id, speakerId, true),
  ]);
  expect((await readItem()).tickedIds).toEqual([people.owner]);
});

test("a new friend who brings it starts without a tick", async () => {
  await tickPackingItem(trip.id, speakerId, true);
  await updatePackingItem(trip.id, speakerId, {
    text: "Small speaker",
    broughtById: null,
  });
  expect((await readItem()).tickedIds).toEqual([people.owner]);

  await giveTo(people.helper);
  expect(await readItem()).toEqual({
    broughtById: people.helper,
    tickedIds: [],
  });
});

test("the things of a removed friend go back to everyone", async () => {
  await giveTo(people.helper);
  await removeFriend(trip.id, people.helper);
  expect((await readItem()).broughtById).toBeNull();
});

test("a friend who leaves keeps nothing, not even what they get right then", async () => {
  for (let delay = 0; delay < 36; delay++) {
    logIn("owner");
    const giving = giveTo(people.helper);
    logIn("helper");
    await sleep(delay % 12);
    await Promise.all([giving, leaveTrip(trip.id)]);

    logIn("owner");
    expect((await readItem()).broughtById).toBeNull();
    await db.tripMember.create({
      data: { tripId: trip.id, userId: people.helper, role: "HELPER" },
    });
  }
});

test("only people of the trip can bring something", async () => {
  const isGone = "This person isn't in the trip any more.";
  const torch = { text: "Torch", broughtById: people.stranger };

  expect(await addPackingItem(trip.id, torch)).toBe(isGone);
  expect(await giveTo(people.stranger)).toBe(isGone);
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("a thing of another trip can't be changed", async () => {
  const otherTrip = await addTrip();
  const isGone = "This was already deleted from the list.";
  const torch = { text: "Torch", broughtById: null };

  expect(await tickPackingItem(otherTrip.id, speakerId, true)).toBe(isGone);
  expect(await updatePackingItem(otherTrip.id, speakerId, torch)).toBe(isGone);
  expect(await deletePackingItem(otherTrip.id, speakerId)).toBe(isGone);
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("the list has room for 100 things with a name", async () => {
  expect(await addPackingItem(trip.id, { text: " ", broughtById: null })).toBe(
    "Type what to pack.",
  );
  await db.packingItem.createMany({
    data: Array.from({ length: maxItemsPerTrip - 1 }, () => ({
      tripId: trip.id,
      text: "Socks",
    })),
  });
  expect(
    await addPackingItem(trip.id, { text: "Torch", broughtById: null }),
  ).toBe("The list can have up to 100 things.");
});

test("My trips says what I still have to pack", async () => {
  expect(await readTodos()).toBe("1 thing to pack");
  await giveTo(people.helper);
  expect(await readTodos()).toBeUndefined();
  logIn("helper");
  expect(await readTodos()).toBe("1 thing to pack");
  await tickPackingItem(trip.id, speakerId, true);
  expect(await readTodos()).toBeUndefined();
});

test("a stranger sees no packing list", async () => {
  logIn("stranger");
  expect(await getPackingItems(trip.id)).toEqual([]);
});
