import { findUserId } from "@/features/auth/session";
import { getMember } from "@/features/trips/trip-access";
import { db } from "@/lib/db";

export async function findPhotoPath(photoId: string) {
  const photo = await db.photo.findUnique({
    where: { id: photoId },
    include: { trip: true },
  });
  if (!photo) return null;
  if (photo.isPublic && photo.trip.isPublic) return photo.path;

  const userId = await findUserId();
  const member = userId ? await getMember(photo.tripId) : null;
  return member ? photo.path : null;
}

export function getPublicPhotos(tripId: string) {
  return db.photo.findMany({
    where: { tripId, isPublic: true, trip: { isPublic: true } },
    select: { id: true, dayNumber: true },
    orderBy: [{ dayNumber: "asc" }, { takenAt: "asc" }, { createdAt: "asc" }],
  });
}
