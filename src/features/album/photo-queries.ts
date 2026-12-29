import { getMember } from "@/features/trips/trip-access";
import { db } from "@/lib/db";

export async function findPhotoPath(photoId: string) {
  const photo = await db.photo.findUnique({ where: { id: photoId } });
  if (!photo) return null;

  const member = await getMember(photo.tripId);
  return member ? photo.path : null;
}
