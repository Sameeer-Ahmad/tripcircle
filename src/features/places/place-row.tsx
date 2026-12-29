"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { PlaceMenu } from "@/features/places/place-menu";
import { PlaceSummary } from "@/features/places/place-summary";
import type { Place } from "@/features/plan/plan-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { cn } from "@/lib/cn";

export function PlaceRow({ place }: { place: Place }) {
  const { canEdit } = useTripPlan();
  const {
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: place.id, disabled: !canEdit });

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn(isDragging && "opacity-40")}
    >
      <div className="hover:bg-panel flex items-center rounded-2xl p-2 transition">
        <div className="min-w-0 flex-1">
          <PlaceSummary place={place} />
        </div>
        {canEdit && (
          <button
            ref={setActivatorNodeRef}
            type="button"
            {...attributes}
            {...listeners}
            aria-label={`Move ${place.name}`}
            className="text-muted grid h-11 w-8 shrink-0 cursor-grab touch-none place-items-center rounded-lg"
          >
            <GripVertical className="size-5" aria-hidden />
          </button>
        )}
        <PlaceMenu place={place} />
      </div>
    </li>
  );
}
