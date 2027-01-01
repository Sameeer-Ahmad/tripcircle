import { after } from "next/server";
import { randomUUID } from "node:crypto";
import {
  findUserId,
  getMe,
  getUserId,
  hasAccount,
} from "@/features/auth/session";
import type { Prisma } from "@/generated/prisma/client";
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
  jest.mocked(hasAccount).mockResolvedValue(true);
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

const everything = {
  members: {
    include: { freeDays: { orderBy: { day: "asc" } } },
    orderBy: { userId: "asc" },
  },
  invites: { orderBy: { role: "asc" } },
  days: { orderBy: { dayNumber: "asc" } },
  places: { orderBy: [{ dayNumber: "asc" }, { position: "asc" }] },
  polls: {
    include: { options: { orderBy: { position: "asc" } }, votes: true },
    orderBy: { id: "asc" },
  },
  bookings: { orderBy: { id: "asc" } },
  packing: { include: { ticks: true }, orderBy: { id: "asc" } },
  photos: { orderBy: { id: "asc" } },
} satisfies Prisma.TripInclude;

export const hotel = {
  title: "Hotel",
  kind: "hotel",
  dayNumber: 0,
  note: "",
  link: "",
} as const;

export const bagaBeach = {
  name: "Baga Beach",
  address: "Goa",
  kind: "beach",
  latitude: 15.5,
  longitude: 73.7,
  dayNumber: 1,
  time: "",
  note: "",
} as const;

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
      invites: { create: [{ role: "HELPER" }, { role: "VIEWER" }] },
      places: {
        create: { ...bagaBeach, position: 0, addedBy: people.owner },
      },
      bookings: {
        create: {
          ...hotel,
          paper: "ticket.pdf",
          addedById: people.owner,
        },
      },
      packing: { create: { text: "Speaker" } },
      photos: {
        create: { path: "photo.jpg", dayNumber: 0, addedById: people.owner },
      },
      polls: {
        create: {
          question: "Which beach?",
          options: {
            create: [
              { text: "Baga", position: 0 },
              { text: "Anjuna", position: 1 },
            ],
          },
        },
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

export async function finishAfterwards() {
  const tasks = jest.mocked(after).mock.calls.map(([task]) => task);
  jest.mocked(after).mockClear();
  for (const task of tasks) if (typeof task === "function") await task();
}

export async function makeOld(path: string) {
  await db.$executeRaw`
    UPDATE storage.objects SET created_at = now() - INTERVAL '2 days'
    WHERE name = ${path}
  `;
}
