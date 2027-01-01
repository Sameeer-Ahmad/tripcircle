import {
  addPhoto,
  deletePhoto,
  updatePhoto,
} from "@/features/album/photo-actions";
import {
  addBooking,
  deleteBooking,
  updateBooking,
} from "@/features/bookings/booking-actions";
import { saveFreeDays } from "@/features/free-days/free-day-actions";
import { changeRole, removeFriend } from "@/features/friends/friend-actions";
import { replaceInvite } from "@/features/friends/invite-actions";
import {
  addPackingItem,
  deletePackingItem,
  tickPackingItem,
  updatePackingItem,
} from "@/features/packing/packing-actions";
import {
  addPlace,
  deletePlace,
  movePin,
  movePlace,
  updatePlace,
} from "@/features/places/place-actions";
import { addDay, removeDay, renameDay } from "@/features/plan/day-actions";
import { orderDay, sortDay } from "@/features/plan/order-actions";
import { getTripPlan } from "@/features/plan/plan-queries";
import {
  deleteTrip,
  setTripPublic,
  updateTrip,
} from "@/features/trips/trip-actions";
import { getMyTrips } from "@/features/trips/trip-queries";
import {
  castVote,
  closePoll,
  createPoll,
  deletePoll,
} from "@/features/votes/poll-actions";
import { getToday, toDateInput } from "@/lib/dates";
import { db } from "@/lib/db";
import { createFilePath } from "@/lib/file-paths";
import {
  addPeople,
  addTrip,
  bagaBeach,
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
jest.mock("next/server", () => ({ after: jest.fn() }));
jest.mock("@/lib/drive-times", () => ({
  getDriveTimes: async () => [
    [0, 9, 1],
    [9, 0, 1],
    [1, 1, 0],
  ],
}));
jest.mock("@/features/auth/session");

type Change = (trip: SampleTrip) => Promise<string | undefined>;

const place = { ...bagaBeach, name: "Fort Aguada" };
const train = { ...hotel, title: "Train", paper: null };
const item = { text: "Torch", broughtById: null };
const spot = { latitude: 10, longitude: 70 };
const dates = { name: "New name", startDate: "", endDate: "" };

const changesForPlanners: Record<string, Change> = {
  addPlace: ({ id }) => addPlace(id, place),
  updatePlace: ({ id, places }) => updatePlace(id, places[0].id, place),
  movePlace: ({ id, places }) =>
    movePlace(id, { placeId: places[0].id, dayNumber: 2, index: 0 }),
  movePin: ({ id, places }) => movePin(id, places[0].id, spot),
  deletePlace: ({ id, places }) => deletePlace(id, places[0].id),
  renameDay: ({ id }) => renameDay(id, 1, "Beaches"),
  addDay: ({ id }) => addDay(id),
  orderDay: ({ id, places: [, first, second, third] }) =>
    orderDay(id, 2, [third.id, second.id, first.id]),
  sortDay: ({ id }) => sortDay(id, 2),
  removeDay: ({ id }) => removeDay(id, 2),
  saveFreeDays: ({ id }) => saveFreeDays(id, [toDateInput(getToday())]),
  createPoll: ({ id }) =>
    createPoll(id, { question: "When?", options: ["May", "June"] }),
  castVote: ({ id, polls }) =>
    castVote(id, polls[0].id, polls[0].options[0].id),
  closePoll: ({ id, polls }) => closePoll(id, polls[0].id),
  deletePoll: ({ id, polls }) => deletePoll(id, polls[0].id),
  addBooking: ({ id }) => addBooking(id, train),
  updateBooking: ({ id, bookings }) => updateBooking(id, bookings[0].id, train),
  deleteBooking: ({ id, bookings }) => deleteBooking(id, bookings[0].id),
  addPackingItem: ({ id }) => addPackingItem(id, item),
  updatePackingItem: ({ id, packing }) =>
    updatePackingItem(id, packing[0].id, item),
  tickPackingItem: ({ id, packing }) =>
    tickPackingItem(id, packing[0].id, true),
  deletePackingItem: ({ id, packing }) => deletePackingItem(id, packing[0].id),
  addPhoto: ({ id }) =>
    addPhoto(id, {
      path: createFilePath(id, "jpg"),
      takenAt: null,
      latitude: null,
      longitude: null,
    }),
  updatePhoto: ({ id, photos }) => updatePhoto(id, photos[0].id, spot),
  deletePhoto: ({ id, photos }) => deletePhoto(id, photos[0].id),
};

const changesForTheOwner: Record<string, Change> = {
  updateTrip: ({ id }) => updateTrip(id, dates),
  setTripPublic: ({ id }) => setTripPublic(id, true),
  deleteTrip: ({ id }) => deleteTrip(id),
  changeRole: ({ id }) => changeRole(id, people.helper, "VIEWER"),
  removeFriend: ({ id }) => removeFriend(id, people.viewer),
  replaceInvite: ({ id }) => replaceInvite(id, "HELPER"),
};

let trip: SampleTrip;

async function expectSaved(person: PersonKind, change: Change) {
  logIn(person);
  expect(await change(trip)).toBeUndefined();
  expect(await readTrip(trip.id)).not.toEqual(trip);
}

async function expectRefused(person: PersonKind, change: Change) {
  logIn(person);
  expect(await change(trip)).toMatch(
    /^Only the owner|^You're not in this trip/,
  );
  expect(await readTrip(trip.id)).toEqual(trip);
}

beforeAll(addPeople);

beforeEach(async () => {
  const { id } = await addTrip();
  await db.place.createMany({
    data: [0, 1, 2].map((position) => ({
      ...bagaBeach,
      dayNumber: 2,
      position,
      tripId: id,
      addedBy: people.owner,
    })),
  });
  trip = (await readTrip(id))!;
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

describe.each(Object.entries(changesForPlanners))("%s", (_name, change) => {
  test.each(["owner", "helper"] as const)("%s can", (person) =>
    expectSaved(person, change),
  );

  test.each(["viewer", "stranger"] as const)("%s can't", (person) =>
    expectRefused(person, change),
  );
});

describe.each(Object.entries(changesForTheOwner))("%s", (_name, change) => {
  test("owner can", () => expectSaved("owner", change));

  test.each(["helper", "viewer", "stranger"] as const)("%s can't", (person) =>
    expectRefused(person, change),
  );
});

test.each([
  ["owner", true],
  ["helper", true],
  ["viewer", false],
] as const)(
  "%s can open the trip, can change it: %s",
  async (person, canEdit) => {
    logIn(person);
    expect(await getTripPlan(trip.id)).toMatchObject({ id: trip.id, canEdit });
    expect((await getMyTrips()).otherTrips).toHaveLength(1);
  },
);

test("a stranger can't open the trip or see it in the list", async () => {
  logIn("stranger");
  expect(await getTripPlan(trip.id)).toBeNull();
  expect(await getMyTrips()).toEqual({ nextTrip: undefined, otherTrips: [] });
});

test("a made-up address opens nothing", async () => {
  logIn("owner");
  expect(await getTripPlan("abc")).toBeNull();
});

test("a helper of one trip can't change a place of another trip", async () => {
  const otherTrip = await addTrip();
  const [{ id: placeId }] = trip.places;
  await db.tripMember.deleteMany({
    where: { tripId: trip.id, role: "HELPER" },
  });
  trip = (await readTrip(trip.id))!;

  logIn("helper");
  const move = { placeId, dayNumber: 2, index: 0 };
  const isGone = "This place was already deleted.";
  expect(await updatePlace(otherTrip.id, placeId, place)).toBe(isGone);
  expect(await movePlace(otherTrip.id, move)).toBe(isGone);
  expect(await movePin(otherTrip.id, placeId, spot)).toBe(isGone);
  expect(await deletePlace(otherTrip.id, placeId)).toBe(isGone);
  expect(await readTrip(trip.id)).toEqual(trip);
});
