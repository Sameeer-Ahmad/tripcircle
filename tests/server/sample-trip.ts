import { randomUUID } from "node:crypto";
import { findUserId, getMe, getUserId } from "@/features/auth/session";
import { db } from "@/lib/db";

export const people = {
  owner: randomUUID(),
  helper: randomUUID(),
  viewer: randomUUID(),
  stranger: randomUUID(),
};

export type PersonKind = keyof typeof people;

export function logIn(person: PersonKind) {
  const id = people[person];
  jest.mocked(getMe).mockResolvedValue({ id, email: "", name: person });
  jest.mocked(getUserId).mockResolvedValue(id);
  jest.mocked(findUserId).mockResolvedValue(id);
}

export async function addPeople() {
  await db.person.createMany({
    data: Object.entries(people).map(([name, id]) => ({ id, name })),
  });
}

export async function removePeople() {
  await db.person.deleteMany({
    where: { id: { in: Object.values(people) } },
  });
}

const everything = { members: { orderBy: { userId: "asc" } } } as const;

export function readTrip(id: string) {
  return db.trip.findUnique({ where: { id }, include: everything });
}

export function addTrip() {
  return db.trip.create({
    data: {
      name: "Permission test",
      dayCount: 2,
      members: {
        create: [
          { userId: people.owner, role: "OWNER" },
          { userId: people.helper, role: "HELPER" },
          { userId: people.viewer, role: "VIEWER" },
        ],
      },
    },
    include: everything,
  });
}

export type SampleTrip = Awaited<ReturnType<typeof addTrip>>;

export async function removeTrips() {
  const userId = { in: Object.values(people) };
  await db.trip.deleteMany({ where: { members: { some: { userId } } } });
}
