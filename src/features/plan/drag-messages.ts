import type { Announcements, UniqueIdentifier } from "@dnd-kit/core";
import { getMove } from "@/features/plan/drop-target";
import { getDayName } from "@/lib/trip-days";

type NamedPlace = { id: string; name: string; dayNumber: number };

export function getDragMessages(places: NamedPlace[]): Announcements {
  function getName(id: UniqueIdentifier) {
    return places.find((place) => place.id === id)?.name ?? "The place";
  }

  function getSpot(id: UniqueIdentifier, targetId?: UniqueIdentifier) {
    const move = targetId && getMove(places, String(id), String(targetId));
    if (!move) return "its old spot";
    return `${getDayName(move.dayNumber)}, number ${move.index + 1}`;
  }

  return {
    onDragStart: ({ active }) => `Picked up ${getName(active.id)}.`,
    onDragOver: ({ active, over }) =>
      `${getName(active.id)} is over ${getSpot(active.id, over?.id)}.`,
    onDragEnd: ({ active, over }) =>
      `${getName(active.id)} was put in ${getSpot(active.id, over?.id)}.`,
    onDragCancel: ({ active }) =>
      `${getName(active.id)} is back in its old spot.`,
  };
}
