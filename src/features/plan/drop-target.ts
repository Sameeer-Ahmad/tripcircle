import {
  closestCenter,
  pointerWithin,
  type CollisionDetection,
} from "@dnd-kit/core";
import { getPlacesOfDay, type PlaceMove } from "@/lib/place-order";

const dayDropStart = "day-";

export function getDayDropId(dayNumber: number) {
  return `${dayDropStart}${dayNumber}`;
}

function isDayDropId(id: string) {
  return id.startsWith(dayDropStart);
}

export const findDropTarget: CollisionDetection = (options) => {
  if (!options.pointerCoordinates) return closestCenter(options);

  const targets = pointerWithin(options);
  const placeTargets = targets.filter(({ id }) => !isDayDropId(String(id)));
  return placeTargets.length ? placeTargets : targets;
};

type DraggedPlace = { id: string; dayNumber: number };

export function getMove(
  places: DraggedPlace[],
  placeId: string,
  targetId: string,
): PlaceMove | undefined {
  if (placeId === targetId) return;

  if (isDayDropId(targetId)) {
    const dayNumber = Number(targetId.slice(dayDropStart.length));
    return {
      placeId,
      dayNumber,
      index: getPlacesOfDay(places, dayNumber).length,
    };
  }

  const targetPlace = places.find((place) => place.id === targetId);
  if (!targetPlace) return;
  const { dayNumber } = targetPlace;
  const index = getPlacesOfDay(places, dayNumber).indexOf(targetPlace);
  return { placeId, dayNumber, index };
}
