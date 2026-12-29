import type { Point } from "@/lib/route-line";
import { ideasDay } from "@/lib/trip-days";

type Stop = { dayNumber: number; latitude: number; longitude: number };

function toPoint({ longitude, latitude }: Stop): Point {
  return [longitude, latitude];
}

export function getRouteStops(places: Stop[], dayNumber: number) {
  const dayPlaces = places.filter((place) => place.dayNumber === dayNumber);
  if (!dayPlaces.length) return [];

  const lastPlaceBefore = places
    .filter(
      (place) => place.dayNumber !== ideasDay && place.dayNumber < dayNumber,
    )
    .toSorted((a, b) => a.dayNumber - b.dayNumber)
    .at(-1);
  const stops = lastPlaceBefore ? [lastPlaceBefore, ...dayPlaces] : dayPlaces;

  return stops.length > 1 ? stops.map(toPoint) : [];
}

export function getLegTo<Leg>(
  placeId: string,
  dayPlaces: { id: string }[],
  legs: Leg[],
): Leg | undefined {
  const placesWithoutLeg = dayPlaces.length - legs.length;
  const placeIndex = dayPlaces.findIndex(({ id }) => id === placeId);
  return legs[placeIndex - placesWithoutLeg];
}
