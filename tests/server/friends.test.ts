import { randomUUID } from "node:crypto";
import { findUserId, getMe } from "@/features/auth/session";
import {
  changeRole,
  leaveTrip,
  removeFriend,
} from "@/features/friends/friend-actions";
import { joinTrip, replaceInvite } from "@/features/friends/invite-actions";
import { getInvitation } from "@/features/friends/invite-queries";
import { getTripPlan } from "@/features/plan/plan-queries";
import { createTrip } from "@/features/trips/trip-actions";
import { getMyTrips } from "@/features/trips/trip-queries";
import { db } from "@/lib/db";
import type { FriendRole } from "@/lib/roles";
import { maxPeoplePerTrip } from "@/lib/trips";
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

const linkIsGone = "This link doesn't work any more.";
const tripIsFull = "This trip already has 20 people.";

let trip: SampleTrip;

function getToken(role: FriendRole) {
  return trip.invites.find((invite) => invite.role === role)!.token;
}

async function getRole(userId: string) {
  const member = await db.tripMember.findUnique({
    where: { tripId_userId: { tripId: trip.id, userId } },
  });
  return member?.role;
}

async function addNewPeople(count: number) {
  const ids = Array.from({ length: count }, () => randomUUID());
  await db.person.createMany({
    data: ids.map((id) => ({ id, name: "Friend" })),
  });
  return ids;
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

test("a new trip gets one link for helpers and one for viewers", async () => {
  logIn("stranger");
  await createTrip({ name: "Fresh trip", startDate: "", endDate: "" });

  const { otherTrips } = await getMyTrips();
  const plan = await getTripPlan(otherTrips[0].id);
  expect(plan?.invites.map(({ role }) => role).toSorted()).toEqual([
    "HELPER",
    "VIEWER",
  ]);
});

test("only the owner gets the invite links", async () => {
  logIn("owner");
  expect((await getTripPlan(trip.id))?.invites).toHaveLength(2);

  for (const person of ["helper", "viewer"] as const) {
    logIn(person);
    expect((await getTripPlan(trip.id))?.invites).toEqual([]);
  }
});

test("the invitation shows the trip, but not its places or links", async () => {
  logIn("stranger");
  const invitation = await getInvitation(getToken("VIEWER"));

  expect(invitation).toMatchObject({
    tripName: "Permission test",
    role: "VIEWER",
    isInTrip: false,
    isLoggedIn: true,
  });
  expect(invitation).not.toHaveProperty("places");
  expect(JSON.stringify(invitation)).not.toContain(getToken("HELPER"));
});

test("a made-up link opens nothing", async () => {
  logIn("stranger");
  for (const token of ["abc", randomUUID()]) {
    expect(await getInvitation(token)).toBeNull();
    expect(await joinTrip(token)).toBe(linkIsGone);
  }
});

test("a new friend joins with the role of the link and their own name", async () => {
  await db.person.delete({ where: { id: people.stranger } });

  logIn("stranger");
  expect(await joinTrip(getToken("VIEWER"))).toBeUndefined();

  expect(await getRole(people.stranger)).toBe("VIEWER");
  const person = await db.person.findUnique({ where: { id: people.stranger } });
  expect(person?.name).toBe("stranger");
});

test("an invite link never changes the role you already have", async () => {
  logIn("viewer");
  expect(await joinTrip(getToken("HELPER"))).toBeUndefined();
  expect(await getRole(people.viewer)).toBe("VIEWER");
});

test("a replaced link stops working, the other one stays", async () => {
  logIn("owner");
  await replaceInvite(trip.id, "HELPER");

  logIn("stranger");
  expect(await joinTrip(getToken("HELPER"))).toBe(linkIsGone);
  expect(await joinTrip(getToken("VIEWER"))).toBeUndefined();
});

test("a removed friend can't come back with an old link", async () => {
  logIn("owner");
  await removeFriend(trip.id, people.helper);

  logIn("helper");
  for (const { token } of trip.invites)
    expect(await joinTrip(token)).toBe(linkIsGone);
  expect(await getRole(people.helper)).toBeUndefined();
});

test("a helper who may only look now can't use the old link", async () => {
  const oldToken = getToken("HELPER");
  logIn("owner");
  await changeRole(trip.id, people.helper, "VIEWER");

  logIn("helper");
  await leaveTrip(trip.id);
  expect(await joinTrip(oldToken)).toBe(linkIsGone);
  await joinTrip(getToken("VIEWER"));
  expect(await getRole(people.helper)).toBe("VIEWER");
});

test("after logging in again, the invitation is still there", async () => {
  const token = getToken("VIEWER");
  jest.mocked(findUserId).mockResolvedValue(undefined);
  await expect(joinTrip(token)).rejects.toMatchObject({
    digest: expect.stringContaining(`/login?next=/join/${token};`),
  });
});

test("the owner can't be removed or made a helper", async () => {
  const isGone = "This person isn't in the trip any more.";

  logIn("owner");
  expect(await removeFriend(trip.id, people.owner)).toBe(isGone);
  expect(await changeRole(trip.id, people.owner, "HELPER")).toBe(isGone);
  expect(await readTrip(trip.id)).toEqual(trip);
});

test("the owner can't leave, but a helper can", async () => {
  logIn("owner");
  expect(await leaveTrip(trip.id)).toBe(
    "This is your trip. You can delete it.",
  );
  logIn("helper");
  await leaveTrip(trip.id);

  expect(await getRole(people.owner)).toBe("OWNER");
  expect(await getRole(people.helper)).toBeUndefined();
});

test("a trip never gets more than 20 people, even all at once", async () => {
  const freeSeats = maxPeoplePerTrip - trip.members.length;
  const newIds = await addNewPeople(freeSeats + 3);

  const answers = await Promise.all(
    newIds.map((id) => {
      jest.mocked(getMe).mockResolvedValueOnce({ id, email: "", name: "New" });
      jest.mocked(findUserId).mockResolvedValueOnce(id);
      return joinTrip(getToken("VIEWER"));
    }),
  );
  expect(answers.filter((answer) => answer === tripIsFull)).toHaveLength(3);
  expect(await db.tripMember.count({ where: { tripId: trip.id } })).toBe(
    maxPeoplePerTrip,
  );

  logIn("helper");
  expect(await joinTrip(getToken("VIEWER"))).toBeUndefined();
  await db.person.deleteMany({ where: { id: { in: newIds } } });
});
