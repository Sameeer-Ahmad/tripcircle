import { moreTrips } from "@/features/public-trips/more-trips";
import { sampleTrips } from "@/features/public-trips/sample-trips";
import { db } from "@/lib/db";
import { licenseLinks, photoCredits } from "@/lib/photo-credits";
import { getSamplePhoto } from "@/lib/trips";

async function savePhoto(placeName: string) {
  const credit = photoCredits.find(({ title }) => title === placeName);
  if (!credit) throw new Error(`No photo for ${placeName}`);

  const { author, license, source } = credit;
  const url = getSamplePhoto(placeName);
  const photo = {
    author,
    license,
    licenseUrl: licenseLinks[license],
    page: source,
  };
  await db.placePhoto.upsert({
    where: { url },
    update: photo,
    create: { url, ...photo },
  });
}

const exploreTrips = [...sampleTrips, ...moreTrips];
const sampleOwner = "00000000-0000-4000-8000-000000000000";

async function saveSampleTrips() {
  await db.trip.deleteMany({
    where: { id: { in: exploreTrips.map(({ id }) => id) } },
  });

  for (const { id, name, about, cover, days } of exploreTrips) {
    const places = days.flatMap((day, index) =>
      day.places.map((place, position) => ({
        ...place,
        photoUrl: getSamplePhoto(place.name),
        position,
        dayNumber: index + 1,
        addedBy: sampleOwner,
      })),
    );

    await Promise.all(places.map(({ name }) => savePhoto(name)));
    await db.trip.create({
      data: {
        id,
        name,
        about,
        cover,
        isPublic: true,
        isInExplore: true,
        dayCount: days.length,
        days: {
          create: days.map(({ title }, index) => ({
            title,
            dayNumber: index + 1,
          })),
        },
        places: { create: places },
      },
    });
  }
}

saveSampleTrips().finally(() => db.$disconnect());
