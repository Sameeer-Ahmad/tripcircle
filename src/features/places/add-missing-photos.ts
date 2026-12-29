import { tellFriends } from "@/features/live/tell-friends";
import type { Place } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { findPlacePhoto } from "@/lib/place-photos";

const pauseInMs = 2 * 60 * 1000;

export async function addMissingPhotos(tripId: string) {
  const places = await db.place.findMany({
    where: { tripId, photoUrl: null, nextPhotoSearch: { lte: new Date() } },
    orderBy: { createdAt: "desc" },
  });

  try {
    for (const place of places)
      if (await reserveSearch(place)) await addPhoto(place);
  } catch (error) {
    console.warn("Photo search stopped, it goes on later.", error);
  }
}

async function reserveSearch({ id }: Place) {
  const now = new Date();
  const { count } = await db.place.updateMany({
    where: { id, nextPhotoSearch: { lte: now } },
    data: { nextPhotoSearch: new Date(now.getTime() + pauseInMs) },
  });
  return count === 1;
}

async function addPhoto(place: Place) {
  const { id, tripId, addedBy } = place;
  const photo = await findPlacePhoto(place);

  await db.$transaction(async (tx) => {
    if (photo)
      await tx.placePhoto.upsert({
        where: { url: photo.url },
        create: photo,
        update: photo,
      });
    await tx.place.updateMany({
      where: { id },
      data: { photoUrl: photo?.url, nextPhotoSearch: null },
    });
    if (photo) await tellFriends(tx, { tripId, userId: addedBy });
  });
}
