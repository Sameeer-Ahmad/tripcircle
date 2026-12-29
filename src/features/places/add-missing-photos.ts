import { tellFriends } from "@/features/live/tell-friends";
import type { Place } from "@/generated/prisma/client";
import { db } from "@/lib/db";
import { findPlacePhoto } from "@/lib/place-photos";

const pauseInMs = 2 * 60 * 1000;

export async function addMissingPhotos(tripId: string) {
  const placesInSearch = await db.place.count({
    where: { tripId, photoUrl: null, nextPhotoSearch: { gt: new Date() } },
  });
  if (placesInSearch > 0) return;

  try {
    let place = await findNextPlace(tripId);
    while (place) {
      if (await reserveSearch(place)) await addPhoto(place);
      place = await findNextPlace(tripId);
    }
  } catch (error) {
    console.warn("Photo search stopped, it goes on later.", error);
  }
}

function findNextPlace(tripId: string) {
  return db.place.findFirst({
    where: { tripId, photoUrl: null, nextPhotoSearch: { lte: new Date() } },
    orderBy: { createdAt: "desc" },
  });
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
