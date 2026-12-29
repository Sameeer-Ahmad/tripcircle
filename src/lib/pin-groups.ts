type ScreenSpot = { x: number; y: number };

type PinGroup<Place> = { spot: ScreenSpot; places: Place[] };

export function groupNearbyPins<Place>(
  places: Place[],
  getSpot: (place: Place) => ScreenSpot,
  distance: number,
) {
  const groups: PinGroup<Place>[] = [];

  for (const place of places) {
    const spot = getSpot(place);
    const nearbyGroup = groups.find(
      (group) =>
        Math.hypot(group.spot.x - spot.x, group.spot.y - spot.y) < distance,
    );

    if (nearbyGroup) nearbyGroup.places.push(place);
    else groups.push({ spot, places: [place] });
  }

  return groups.map((group) => group.places);
}
