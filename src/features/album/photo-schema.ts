import { z } from "zod";
import { spotSchema } from "@/features/places/place-schema";

const photoSpot = {
  latitude: spotSchema.shape.latitude.nullable(),
  longitude: spotSchema.shape.longitude.nullable(),
};

export const newPhotoSchema = z.object({
  ...photoSpot,
  path: z.string(),
  takenAt: z.iso.datetime().nullable(),
});

export type NewPhoto = z.infer<typeof newPhotoSchema>;

export const photoChangesSchema = z
  .object({ ...photoSpot, dayNumber: z.int().min(0), isPublic: z.boolean() })
  .partial();

export type PhotoChanges = z.infer<typeof photoChangesSchema>;
