import { deleteTrip, updateTrip } from "@/features/trips/trip-actions";
import { getMyTrips, getTrip } from "@/features/trips/trip-queries";
import { db } from "@/lib/db";
import {
  addPeople,
  addTrip,
  logIn,
  readTrip,
  removePeople,
  removeTrips,
  type SampleTrip,
} from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("@/features/auth/session");

type Change = (trip: SampleTrip) => Promise<string | undefined>;

const dates = { name: "New name", startDate: "", endDate: "" };

const changesForTheOwner: Record<string, Change> = {
  updateTrip: ({ id }) => updateTrip(id, dates),
  deleteTrip: ({ id }) => deleteTrip(id),
};

let trip: SampleTrip;

beforeAll(addPeople);

beforeEach(async () => {
  trip = await addTrip();
});

afterEach(removeTrips);

afterAll(async () => {
  await removePeople();
  await db.$disconnect();
});

describe.each(Object.entries(changesForTheOwner))("%s", (_name, change) => {
  test("owner can", async () => {
    logIn("owner");
    expect(await change(trip)).toBeUndefined();
    expect(await readTrip(trip.id)).not.toEqual(trip);
  });

  test.each(["helper", "viewer", "stranger"] as const)(
    "%s can't",
    async (person) => {
      logIn(person);
      expect(await change(trip)).toMatch(
        /^Only the owner|^You're not in this trip/,
      );
      expect(await readTrip(trip.id)).toEqual(trip);
    },
  );
});

test.each(["owner", "helper", "viewer"] as const)(
  "%s can open the trip",
  async (person) => {
    logIn(person);
    expect(await getTrip(trip.id)).toMatchObject({ id: trip.id });
    expect((await getMyTrips()).otherTrips).toHaveLength(1);
  },
);

test("a stranger can't open the trip or see it in the list", async () => {
  logIn("stranger");
  expect(await getTrip(trip.id)).toBeNull();
  expect(await getMyTrips()).toEqual({ nextTrip: undefined, otherTrips: [] });
});

test("a made-up address opens nothing", async () => {
  logIn("owner");
  expect(await getTrip("abc")).toBeNull();
});
