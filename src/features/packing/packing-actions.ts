"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import {
  maxItemsPerTrip,
  packingItemSchema,
  type PackingItemDetails,
} from "@/features/packing/packing-schema";
import { changeTrip, type Transaction } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";

const itemIsGone = "This was already deleted from the list.";
const friendIsGone = "This person isn't in the trip any more.";

const itemIdSchema = z.uuid();

function findItem(tx: Transaction, tripId: string, itemId: string) {
  return tx.packingItem.findFirst({
    where: { id: itemIdSchema.parse(itemId), tripId },
  });
}

async function isInTrip(tx: Transaction, tripId: string, userId: string) {
  const member = await tx.tripMember.findUnique({
    where: { tripId_userId: { tripId, userId } },
  });
  return member !== null;
}

export async function addPackingItem(
  tripId: string,
  details: PackingItemDetails,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const item = packingItemSchema.safeParse(details);
  if (!item.success) return item.error.issues[0].message;

  const { text, broughtById } = item.data;

  return changeTrip(tripId, async (tx) => {
    if (broughtById && !(await isInTrip(tx, tripId, broughtById)))
      return { problem: friendIsGone };
    const itemCount = await tx.packingItem.count({ where: { tripId } });
    if (itemCount >= maxItemsPerTrip)
      return { problem: `The list can have up to ${maxItemsPerTrip} things.` };

    await tx.packingItem.create({ data: { tripId, text, broughtById } });
    return { news: `added ${text} to the packing list` };
  });
}

export async function updatePackingItem(
  tripId: string,
  itemId: string,
  details: PackingItemDetails,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const item = packingItemSchema.safeParse(details);
  if (!item.success) return item.error.issues[0].message;

  const { text, broughtById } = item.data;

  return changeTrip(tripId, async (tx) => {
    const oldItem = await findItem(tx, tripId, itemId);
    if (!oldItem) return { problem: itemIsGone };
    if (broughtById && !(await isInTrip(tx, tripId, broughtById)))
      return { problem: friendIsGone };

    if (oldItem.broughtById !== broughtById)
      await tx.packingTick.deleteMany({ where: { itemId } });
    await tx.packingItem.update({ where: { id: itemId }, data: item.data });
    return { news: `changed ${text} on the packing list` };
  });
}

export async function tickPackingItem(
  tripId: string,
  itemId: string,
  isTicked: boolean,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const myId = await getUserId();

  return changeTrip(tripId, async (tx) => {
    const item = await findItem(tx, tripId, itemId);
    if (!item) return { problem: itemIsGone };

    const tick = { itemId, userId: item.broughtById ?? myId };
    await tx.packingTick.deleteMany({ where: tick });
    if (isTicked) await tx.packingTick.create({ data: tick });
    return { news: `${isTicked ? "packed" : "unpacked"} ${item.text}` };
  });
}

export async function deletePackingItem(tripId: string, itemId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    const item = await findItem(tx, tripId, itemId);
    if (!item) return { problem: itemIsGone };

    await tx.packingItem.delete({ where: { id: itemId } });
    return { news: `deleted ${item.text} from the packing list` };
  });
}
