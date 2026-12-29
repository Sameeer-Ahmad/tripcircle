import { changeRole, removeFriend } from "@/features/friends/friend-actions";
import { replaceInvite } from "@/features/friends/invite-actions";
import { addPlace } from "@/features/places/place-actions";
import { db } from "@/lib/db";
import { getTripTopic } from "@/lib/live";
import {
  addPeople,
  addTrip,
  bagaBeach,
  logIn,
  people,
  removePeople,
  removeTrips,
  type PersonKind,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("next/server", () => ({ after: jest.fn() }));
jest.mock("@/features/auth/session");

let trip: SampleTrip;

function readNews() {
  return db.$queryRaw<{ text: string; private: boolean }[]>`
    SELECT payload->>'text' AS text, private
    FROM realtime.messages
    WHERE topic = ${getTripTopic(trip.id)}
    ORDER BY inserted_at
  `;
}

function canListen(person: PersonKind) {
  const claims = JSON.stringify({ sub: people[person], role: "authenticated" });
  return db.$transaction(async (tx) => {
    await tx.$queryRaw`
      SELECT
        set_config('request.jwt.claims', ${claims}, true),
        set_config('realtime.topic', ${getTripTopic(trip.id)}, true),
        set_config('role', 'authenticated', true)
    `;
    const [{ count }] = await tx.$queryRaw<{ count: bigint }[]>`
      SELECT count(*) FROM realtime.messages
      WHERE topic = ${getTripTopic(trip.id)}
    `;
    return count > 0;
  });
}

beforeAll(addPeople);

beforeEach(async () => {
  trip = await addTrip();
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

test("a change tells the friends who did what", async () => {
  logIn("helper");
  await addPlace(trip.id, { ...bagaBeach, name: "Fort Aguada" });
  logIn("owner");
  await changeRole(trip.id, people.helper, "VIEWER");

  expect(await readNews()).toEqual([
    { text: "helper added Fort Aguada to Day 1", private: true },
    { text: "owner made helper a viewer", private: true },
  ]);
});

test("a new invite link reaches the other open pages without a message", async () => {
  logIn("owner");
  await replaceInvite(trip.id, "HELPER");

  expect(await readNews()).toEqual([{ text: "", private: true }]);
});

test("a refused change tells nobody", async () => {
  logIn("viewer");
  await addPlace(trip.id, bagaBeach);
  logIn("helper");
  await addPlace(trip.id, { ...bagaBeach, dayNumber: 9 });

  expect(await readNews()).toEqual([]);
});

test("only people in the trip hear about changes", async () => {
  logIn("owner");
  await addPlace(trip.id, bagaBeach);

  for (const person of ["owner", "helper", "viewer"] as const)
    expect(await canListen(person)).toBe(true);
  expect(await canListen("stranger")).toBe(false);

  await removeFriend(trip.id, people.viewer);
  expect(await canListen("viewer")).toBe(false);
});
