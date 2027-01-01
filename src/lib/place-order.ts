export const maxPlacesToSort = 10;

export function staysInPlace({ time }: { time: string }, position: number) {
  return position === 0 || time !== "";
}

type OrderedPlace = { id: string; dayNumber: number };

export function moveInOrder(ids: string[], movedId: string, index: number) {
  const otherIds = ids.filter((id) => id !== movedId);
  return [...otherIds.slice(0, index), movedId, ...otherIds.slice(index)];
}

export function getPlacesOfDay<Place extends OrderedPlace>(
  places: Place[],
  dayNumber: number,
) {
  return places.filter((place) => place.dayNumber === dayNumber);
}

export type PlaceMove = { placeId: string; dayNumber: number; index: number };

export function applyMove<Place extends OrderedPlace>(
  places: Place[],
  { placeId, dayNumber, index }: PlaceMove,
) {
  const movedPlace = places.find((place) => place.id === placeId);
  if (!movedPlace) return places;

  const otherPlaces = places.filter((place) => place.id !== placeId);
  const dayPlaces = getPlacesOfDay(otherPlaces, dayNumber);
  const restOfTrip = otherPlaces.filter(
    (place) => place.dayNumber !== dayNumber,
  );

  return [
    ...restOfTrip,
    ...dayPlaces.slice(0, index),
    { ...movedPlace, dayNumber },
    ...dayPlaces.slice(index),
  ];
}
