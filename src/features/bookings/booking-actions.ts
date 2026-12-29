"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import {
  bookingSchema,
  maxBookingsPerTrip,
  type BookingDetails,
} from "@/features/bookings/booking-schema";
import { changeTrip, type Transaction } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import { isFileOfTrip } from "@/lib/file-paths";
import { deleteFiles } from "@/lib/files";
import { maxPapersPerTrip, tooManyPapers } from "@/lib/papers";

const bookingIsGone = "This booking was already deleted.";
const dayIsGone = "That day isn't in the trip any more.";

const bookingIdSchema = z.uuid();

function readBooking(tripId: string, details: BookingDetails) {
  return bookingSchema
    .refine(
      ({ paper }) => !paper || isFileOfTrip(paper, tripId),
      "Choose the file again.",
    )
    .safeParse(details);
}

function findBooking(tx: Transaction, tripId: string, bookingId: string) {
  return tx.booking.findFirst({
    where: { id: bookingIdSchema.parse(bookingId), tripId },
  });
}

async function hasRoomForPaper(tx: Transaction, tripId: string) {
  const paperCount = await tx.booking.count({
    where: { tripId, paper: { not: null } },
  });
  return paperCount < maxPapersPerTrip;
}

async function deletePaper(paper: string | null) {
  if (paper) await deleteFiles("papers", [paper]);
}

export async function addBooking(tripId: string, details: BookingDetails) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const booking = readBooking(tripId, details);
  if (!booking.success) return booking.error.issues[0].message;
  const { dayNumber, paper } = booking.data;
  const addedById = await getUserId();

  return changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber > dayCount) return { problem: dayIsGone };
    const bookingCount = await tx.booking.count({ where: { tripId } });
    if (bookingCount >= maxBookingsPerTrip)
      return {
        problem: `A trip can have up to ${maxBookingsPerTrip} bookings.`,
      };
    if (paper && !(await hasRoomForPaper(tx, tripId)))
      return { problem: tooManyPapers };

    await tx.booking.create({ data: { ...booking.data, tripId, addedById } });
    return { news: "added a booking" };
  });
}

export async function updateBooking(
  tripId: string,
  bookingId: string,
  details: BookingDetails,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const booking = readBooking(tripId, details);
  if (!booking.success) return booking.error.issues[0].message;
  const { dayNumber, paper } = booking.data;

  return changeTrip(tripId, async (tx, dayCount) => {
    if (dayNumber > dayCount) return { problem: dayIsGone };
    const oldBooking = await findBooking(tx, tripId, bookingId);
    if (!oldBooking) return { problem: bookingIsGone };

    const oldPaper = oldBooking.paper;
    if (paper && !oldPaper && !(await hasRoomForPaper(tx, tripId)))
      return { problem: tooManyPapers };

    await tx.booking.update({ where: { id: bookingId }, data: booking.data });
    const isReplaced = paper !== undefined && paper !== oldPaper;
    return {
      news: "changed a booking",
      afterwards: isReplaced ? () => deletePaper(oldPaper) : undefined,
    };
  });
}

export async function deleteBooking(tripId: string, bookingId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    const booking = await findBooking(tx, tripId, bookingId);
    if (!booking) return { problem: bookingIsGone };

    await tx.booking.delete({ where: { id: bookingId } });
    return {
      news: "deleted a booking",
      afterwards: () => deletePaper(booking.paper),
    };
  });
}
