import { z } from "zod";
import { countDays } from "@/lib/dates";
import { maxNameLength } from "@/lib/text";
import { maxTripDays } from "@/lib/trips";

const dateField = z.iso.date("Choose a correct date.").or(z.literal(""));

export const tripSchema = z
  .object({
    name: z
      .string()
      .trim()
      .min(1, "Give your trip a name.")
      .max(maxNameLength, "Use a shorter name."),
    startDate: dateField,
    endDate: dateField,
  })
  .transform(({ name, startDate, endDate }) => ({
    name,
    startDate: startDate ? new Date(startDate) : null,
    endDate: endDate ? new Date(endDate) : null,
  }))
  .superRefine(({ startDate, endDate }, context) => {
    if (!endDate) return;
    if (!startDate) {
      context.addIssue("Choose the first day too.");
      return;
    }

    const nights = countDays(startDate, endDate);
    if (nights < 0) context.addIssue("The last day is before the first day.");
    if (nights >= maxTripDays)
      context.addIssue(`A trip can have up to ${maxTripDays} days.`);
  });

export type TripDetails = z.input<typeof tripSchema>;
