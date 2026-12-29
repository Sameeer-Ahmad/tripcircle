import { z } from "zod";
import { placeKindNames } from "@/lib/place-kinds";

export const maxPlaceNameLength = 100;
export const maxNoteLength = 300;
export const maxPlacesPerTrip = 100;

export const spotSchema = z.object({
  latitude: z.number().min(-90).max(90),
  longitude: z.number().min(-180).max(180),
});

export const placeSchema = spotSchema.extend({
  name: z
    .string()
    .trim()
    .min(1, "Give the place a name.")
    .max(maxPlaceNameLength, "Use a shorter name."),
  address: z.string().trim().max(300),
  kind: z.enum(placeKindNames),
  dayNumber: z.int().min(0),
  time: z.iso.time({ precision: -1 }).or(z.literal("")),
  note: z.string().trim().max(maxNoteLength, "Use a shorter note."),
});

export const placeChangesSchema = placeSchema.omit({
  latitude: true,
  longitude: true,
});

export type PlaceDetails = z.input<typeof placeSchema>;
export type PlaceChanges = z.input<typeof placeChangesSchema>;
