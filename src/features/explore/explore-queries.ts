import { db } from "@/lib/db";
import { ideasDay } from "@/lib/trip-days";
import { coverPlaces, getCover, getTripSummary } from "@/lib/trips";

const maxResults = 50;

const isPlanned = { dayNumber: { not: ideasDay } };

function hasWord(word: string) {
  const text = { contains: word, mode: "insensitive" } as const;
  return {
    OR: [
      { name: text },
      { places: { some: { ...isPlanned, name: text } } },
      { places: { some: { ...isPlanned, address: text } } },
    ],
  };
}

export async function searchPublicTrips(search: string) {
  const words = search.split(/[\s\0]+/).filter(Boolean);

  const trips = await db.trip.findMany({
    where: {
      isPublic: true,
      isInExplore: true,
      AND: words.map(hasWord),
    },
    include: {
      places: coverPlaces,
      _count: { select: { places: { where: isPlanned } } },
    },
    orderBy: { name: "asc" },
    take: maxResults,
  });

  return trips.map((trip) => ({
    id: trip.id,
    name: trip.name,
    about: trip.about,
    cover: getCover(trip),
    summary: getTripSummary(trip.dayCount, trip._count.places),
  }));
}
