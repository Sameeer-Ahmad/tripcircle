import {
  createTrip,
  deleteTrip,
  updateTrip,
} from "@/features/trips/trip-actions";
import { getMyTrips } from "@/features/trips/trip-queries";
import { addDays, getToday, toDateInput } from "@/lib/dates";
import { db } from "@/lib/db";
import { maxTripsPerPerson } from "@/lib/trips";
import { logIn, people, removePeople, removeTrips } from "./sample-trip";

jest.mock("next/cache", () => ({ refresh: jest.fn() }));
jest.mock("next/server", () => ({ after: jest.fn() }));
jest.mock("@/features/auth/session");

const noDates = { startDate: "", endDate: "" };

async function readMyTrip() {
  const { nextTrip, otherTrips } = await getMyTrips();
  return nextTrip ?? otherTrips[0];
}

beforeEach(() => logIn("owner"));

afterEach(async () => {
  await removeTrips();
  await removePeople();
});

afterAll(() => db.$disconnect());

test("the first trip also saves who you are", async () => {
  expect(await createTrip({ name: " Goa ", ...noDates })).toBeUndefined();

  expect(await readMyTrip()).toMatchObject({ name: "Goa", dayCount: 1 });
  const person = await db.person.findUnique({ where: { id: people.owner } });
  expect(person?.name).toBe("owner");
});

test("saves nothing when the details are wrong", async () => {
  expect(await createTrip({ name: "", ...noDates })).toBe(
    "Give your trip a name.",
  );
  expect(await readMyTrip()).toBeUndefined();
});

test("counts the days from the dates, and keeps them without dates", async () => {
  const dates = { startDate: "2030-01-08", endDate: "2030-01-12" };
  await createTrip({ name: "Goa", ...dates });
  const { id } = await readMyTrip();
  expect(await readMyTrip()).toMatchObject({ ...dates, dayCount: 5 });

  await updateTrip(id, { name: "Goa", ...noDates });
  expect(await readMyTrip()).toMatchObject({ ...noDates, dayCount: 5 });
});

test("the next trip is the one that starts first", async () => {
  await createTrip({ name: "Later", startDate: "2030-05-01", endDate: "" });
  await createTrip({ name: "Sooner", startDate: "2030-02-01", endDate: "" });
  await createTrip({ name: "Over", startDate: "2020-02-01", endDate: "" });

  const { nextTrip, otherTrips } = await getMyTrips();
  expect(nextTrip?.name).toBe("Sooner");
  expect(otherTrips.map(({ name }) => name)).toEqual(["Over", "Later"]);
});

test("a trip can be deleted only once", async () => {
  await createTrip({ name: "Goa", ...noDates });
  const { id } = await readMyTrip();

  expect(await deleteTrip(id)).toBeUndefined();
  expect(await deleteTrip(id)).toBe("You're not in this trip any more.");
});

test("one person can't make endless trips, even all at once", async () => {
  const tooMany = "You can have up to 20 trips. Delete one first.";
  const answers = await Promise.all(
    Array.from({ length: maxTripsPerPerson + 5 }, () =>
      createTrip({ name: "Limit test", ...noDates }),
    ),
  );

  expect(answers.filter((answer) => answer === tooMany)).toHaveLength(5);
  expect((await getMyTrips()).otherTrips).toHaveLength(maxTripsPerPerson);
});

test("a trip that is on stays on when you take away its last day", async () => {
  const yesterday = toDateInput(addDays(getToday(), -1));
  const nextWeek = toDateInput(addDays(getToday(), 6));
  await createTrip({ name: "Goa", startDate: yesterday, endDate: nextWeek });
  const { id } = await readMyTrip();

  await updateTrip(id, { name: "Goa", startDate: yesterday, endDate: "" });
  expect((await getMyTrips()).nextTrip).toMatchObject({ dayCount: 8 });
});
