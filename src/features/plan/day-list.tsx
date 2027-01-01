"use client";

import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { useState } from "react";
import { PlaceSummary } from "@/features/places/place-summary";
import { DaySection } from "@/features/plan/day-section";
import { getDragMessages } from "@/features/plan/drag-messages";
import { findDropTarget, getMove } from "@/features/plan/drop-target";
import { WeatherCredit } from "@/features/plan/weather-credit";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { getPlacesOfDay } from "@/lib/place-order";
import { ideasDay } from "@/lib/trip-days";

const ideas = { dayNumber: ideasDay, title: "Ideas for later", date: "" };

export function DayList() {
  const { days, places, movePlace } = useTripPlan();
  const { selectedDay } = useTripView();
  const [draggedId, setDraggedId] = useState<string>();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const draggedPlace = places.find(({ id }) => id === draggedId);
  const shownDays = [...days, ideas].filter(
    ({ dayNumber }) => selectedDay === undefined || selectedDay === dayNumber,
  );

  function handleDrop({ active, over }: DragEndEvent) {
    setDraggedId(undefined);
    if (!over) return;
    const move = getMove(places, String(active.id), String(over.id));
    if (move) movePlace(move);
  }

  return (
    <DndContext
      id="trip-days"
      sensors={sensors}
      accessibility={{ announcements: getDragMessages(places) }}
      collisionDetection={findDropTarget}
      onDragStart={({ active }) => setDraggedId(String(active.id))}
      onDragCancel={() => setDraggedId(undefined)}
      onDragEnd={handleDrop}
    >
      <div className="grid gap-4">
        {shownDays.map((day) => (
          <DaySection
            key={day.dayNumber}
            day={day}
            places={getPlacesOfDay(places, day.dayNumber)}
          />
        ))}
        <WeatherCredit />
      </div>
      <DragOverlay>
        {draggedPlace && (
          <div className="rounded-2xl bg-white p-2 shadow-xl">
            <PlaceSummary place={draggedPlace} />
          </div>
        )}
      </DragOverlay>
    </DndContext>
  );
}
