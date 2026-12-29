"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";
import { useEffect } from "react";
import { PlaceMenu } from "@/features/places/place-menu";
import { PlaceSummary } from "@/features/places/place-summary";
import { DriveLeg } from "@/features/plan/drive-leg";
import type { Place } from "@/features/plan/plan-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { cn } from "@/lib/cn";

export function PlaceRow({ place }: { place: Place }) {
  const { canEdit } = useTripPlan();
  const { screen, selectedPlace, selectPlace, setScreen } = useTripView();
  const isSelected = selectedPlace?.id === place.id;
  const {
    node,
    attributes,
    listeners,
    setNodeRef,
    setActivatorNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({ id: place.id, disabled: !canEdit });

  useEffect(() => {
    if (isSelected) node.current?.scrollIntoView({ block: "nearest" });
  }, [isSelected, screen, node]);

  function showOnMap() {
    selectPlace(place);
    setScreen("map");
  }

  return (
    <li
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={cn("scroll-my-6", isDragging && "opacity-40")}
    >
      <DriveLeg place={place} className="py-0.5 pl-9 sm:pl-14" />
      <div
        className={cn(
          "hover:bg-panel flex items-center rounded-2xl p-2 transition",
          isSelected && "bg-sun/45 hover:bg-sun/45",
        )}
      >
        <button
          type="button"
          aria-pressed={isSelected}
          onClick={showOnMap}
          className="min-w-0 flex-1 cursor-pointer rounded-xl"
        >
          <PlaceSummary place={place} />
        </button>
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
