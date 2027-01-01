"use client";

import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Plus } from "lucide-react";
import { PlaceRow } from "@/features/places/place-row";
import { BestOrderButton } from "@/features/plan/best-order-button";
import { DayHeading } from "@/features/plan/day-heading";
import { DayTicket } from "@/features/plan/day-ticket";
import { getDayDropId } from "@/features/plan/drop-target";
import type { Place } from "@/features/plan/plan-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { getDayColor, ideasDay, type TripDayInfo } from "@/lib/trip-days";

type DaySectionProps = {
  day: TripDayInfo;
  places: Place[];
};

export function DaySection({ day, places }: DaySectionProps) {
  const { canEdit } = useTripPlan();
  const { setPlaceForm } = useTripView();
  const { dayNumber } = day;
  const { setNodeRef, isOver } = useDroppable({ id: getDayDropId(dayNumber) });

  return (
    <section
      ref={setNodeRef}
      aria-label={day.title || `Day ${dayNumber}`}
      style={{ outlineColor: isOver ? getDayColor(dayNumber) : "transparent" }}
      className="rounded-3xl outline-3 outline-offset-4 outline-dashed"
    >
      <DayTicket day={day}>
        <DayHeading day={day} />
        <SortableContext
          items={places.map(({ id }) => id)}
          strategy={verticalListSortingStrategy}
        >
          <ul className="-mx-2 mt-3 grid">
            {places.map((place) => (
              <PlaceRow key={place.id} place={place} />
            ))}
          </ul>
        </SortableContext>
        {!places.length && <p className="text-muted">Nothing here yet.</p>}
        {canEdit && (
          <div className="-mb-1 -ml-3 flex flex-wrap">
            <button
              type="button"
              onClick={() => setPlaceForm({ draft: { dayNumber } })}
              className="hover:bg-panel inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 font-semibold"
            >
              <Plus className="size-5" aria-hidden />
              Add a place
            </button>
            {dayNumber !== ideasDay && (
              <BestOrderButton dayNumber={dayNumber} places={places} />
            )}
          </div>
        )}
      </DayTicket>
    </section>
  );
}
