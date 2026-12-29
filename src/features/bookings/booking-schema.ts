import { z } from "zod";
import { bookingKindNames } from "@/features/bookings/booking-kinds";

export const maxBookingTitleLength = 100;
export const maxBookingNoteLength = 300;
export const maxBookingsPerTrip = 50;

function addHttps(link: string) {
  return !link || /^https?:\/\//i.test(link) ? link : `https://${link}`;
}

export const bookingSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, "Say what you booked.")
    .max(maxBookingTitleLength, "Use a shorter name."),
  kind: z.enum(bookingKindNames),
  dayNumber: z.int().min(0),
  note: z.string().trim().max(maxBookingNoteLength, "Use a shorter note."),
  link: z
    .string()
    .trim()
    .max(1000, "Use a shorter link.")
    .transform(addHttps)
    .pipe(
      z
        .url({ protocol: /^https?$/, message: "Check the link." })
        .or(z.literal("")),
    ),
  paper: z.string().nullable(),
});

export type BookingDetails = z.input<typeof bookingSchema>;
