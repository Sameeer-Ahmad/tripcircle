"use server";

import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import {
  newPhotoSchema,
  photoChangesSchema,
  type NewPhoto,
  type PhotoChanges,
} from "@/features/album/photo-schema";
import { changeTrip, type Transaction } from "@/features/trips/change-trip";
import { getEditProblem } from "@/features/trips/trip-access";
import { db } from "@/lib/db";
import { createFilePath, isFileOfTrip } from "@/lib/file-paths";
import {
  createUploadToken,
  deleteFiles,
  deleteUnusedFiles,
  hasSpaceForFiles,
  noSpaceLeft,
} from "@/lib/files";
import { getPhotoDay, maxPhotosPerTrip } from "@/lib/photos";

const photoIsGone = "This photo was already deleted.";
const dayIsGone = "That day isn't in the trip any more.";
const tooManyPhotos = `A trip can have up to ${maxPhotosPerTrip} photos.`;

const photoIdSchema = z.uuid();

function findPhoto(tx: Transaction, tripId: string, photoId: string) {
  return tx.photo.findFirst({
    where: { id: photoIdSchema.parse(photoId), tripId },
  });
}

export async function startPhotoUpload(tripId: string) {
  const problem = await getEditProblem(tripId);
  if (problem) return { problem };

  const photoCount = await db.photo.count({ where: { tripId } });
  if (photoCount >= maxPhotosPerTrip) return { problem: tooManyPhotos };
  await deleteUnusedFiles();
  if (!(await hasSpaceForFiles())) return { problem: noSpaceLeft };

  const path = createFilePath(tripId, "jpg");
  return { path, token: await createUploadToken("photos", path) };
}

export async function addPhoto(tripId: string, newPhoto: NewPhoto) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const photo = newPhotoSchema.parse(newPhoto);
  if (!isFileOfTrip(photo.path, tripId)) return "Choose the photo again.";

  const addedById = await getUserId();
  const takenAt = photo.takenAt ? new Date(photo.takenAt) : null;

  return changeTrip(tripId, async (tx) => {
    const photoCount = await tx.photo.count({ where: { tripId } });
    if (photoCount >= maxPhotosPerTrip) return { problem: tooManyPhotos };

    const trip = await tx.trip.findUniqueOrThrow({ where: { id: tripId } });
    const dayNumber = getPhotoDay(takenAt, trip);

    await tx.photo.create({
      data: { ...photo, tripId, takenAt, dayNumber, addedById },
    });
    return { news: "added a photo" };
  });
}

export async function updatePhoto(
  tripId: string,
  photoId: string,
  newChanges: PhotoChanges,
) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;
  const changes = photoChangesSchema.parse(newChanges);

  return changeTrip(tripId, async (tx, dayCount) => {
    if (changes.dayNumber && changes.dayNumber > dayCount)
      return { problem: dayIsGone };
    const photo = await findPhoto(tx, tripId, photoId);
    if (!photo) return { problem: photoIsGone };

    await tx.photo.update({ where: { id: photoId }, data: changes });
    return { news: "changed a photo" };
  });
}

export async function deletePhoto(tripId: string, photoId: string) {
  const notAllowed = await getEditProblem(tripId);
  if (notAllowed) return notAllowed;

  return changeTrip(tripId, async (tx) => {
    const photo = await findPhoto(tx, tripId, photoId);
    if (!photo) return { problem: photoIsGone };

    await tx.photo.delete({ where: { id: photoId } });
    return {
      news: "deleted a photo",
      afterwards: () => deleteFiles("photos", [photo.path]),
    };
  });
}
