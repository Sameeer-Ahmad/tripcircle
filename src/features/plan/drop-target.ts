import {
  closestCenter,
  pointerWithin,
  type CollisionDetection,
  type UniqueIdentifier,
} from "@dnd-kit/core";
import { getPlacesOfDay, type PlaceMove } from "@/lib/place-order";

const dayDropStart = "day-";

export function getDayDropId(dayNumber: number) {
  return `${dayDropStart}${dayNumber}`;
}

export function isDayDropId(id: UniqueIdentifier) {
  return String(id).startsWith(dayDropStart);
}

type Rects = Parameters<CollisionDetection>[0]["droppableRects"];

function findPlaceBelow(
  rects: Rects,
  dayId: UniqueIdentifier,
  pointerY: number,
) {
  const dayBottom = rects.get(dayId)?.bottom ?? pointerY;
  const placesBelow = [...rects]
    .filter(([id]) => !isDayDropId(id))
    .map(([id, { top }]) => ({ id, top }))
    .filter(({ top }) => top > pointerY && top < dayBottom);
  return placesBelow.toSorted((a, b) => a.top - b.top).at(0);
}

export const findDropTarget: CollisionDetection = (options) => {
  const { pointerCoordinates, droppableRects } = options;
  if (!pointerCoordinates) return closestCenter(options);

  const targets = pointerWithin(options);
  const placeTargets = targets.filter(({ id }) => !isDayDropId(id));
  if (placeTargets.length || !targets.length) return placeTargets;

  const placeBelow = findPlaceBelow(
    droppableRects,
    targets[0].id,
    pointerCoordinates.y,
  );
  return placeBelow ? [{ id: placeBelow.id }] : targets;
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
