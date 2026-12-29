import { db } from "@/lib/db";
import { deleteFiles, deleteTripFiles } from "@/lib/files";

export async function deletePersonFiles(userId: string, ownTripIds: string[]) {
  const [bookings, photos] = await Promise.all([
    db.booking.findMany({ where: { addedById: userId } }),
    db.photo.findMany({ where: { addedById: userId } }),
  ]);
  const papers = bookings.flatMap(({ paper }) => paper ?? []);

  await deleteFiles("papers", papers);
  await deleteFiles(
    "photos",
    photos.map(({ path }) => path),
  );
  for (const tripId of ownTripIds) await deleteTripFiles(tripId);
}
