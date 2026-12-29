import { z } from "zod";

export const maxItemLength = 80;
export const maxItemsPerTrip = 100;

export const packingItemSchema = z.object({
  text: z
    .string()
    .trim()
    .min(1, "Type what to pack.")
    .max(maxItemLength, "Use fewer words."),
  broughtById: z.uuid().nullable(),
});

export type PackingItemDetails = z.input<typeof packingItemSchema>;
