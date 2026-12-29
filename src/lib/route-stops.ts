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

type Place = Stop & { id: string };
type Route<Leg> = { stops: Point[]; road: { legs: Leg[] } | null };

export function getLegTo<Leg>(
  { id, dayNumber }: { id: string; dayNumber: number },
  places: Place[],
  { stops, road }: Route<Leg>,
) {
  const dayPlaces = places.filter((place) => place.dayNumber === dayNumber);
  const currentStops = getRouteStops(places, dayNumber);
  const stopsBefore = currentStops.length - dayPlaces.length;
  const stopIndex =
    dayPlaces.findIndex((place) => place.id === id) + stopsBefore;
  const start = String(currentStops[stopIndex - 1]);
  const end = String(currentStops[stopIndex]);

  return road?.legs.find(
    (_leg, index) =>
      String(stops[index]) === start && String(stops[index + 1]) === end,
  );
}
