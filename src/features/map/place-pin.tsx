"use client";

import type { Map } from "maplibre-gl";
import { useOptimistic } from "react";
import { MapMarker, type Spot } from "@/features/map/map-marker";
import { PinShape } from "@/features/map/pin-shape";
import { movePin } from "@/features/places/place-actions";
import { PlacePicture } from "@/features/places/place-picture";
import type { Place } from "@/features/plan/plan-queries";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { cn } from "@/lib/cn";
import type { LabelSide } from "@/lib/pin-labels";
import { getDayName } from "@/lib/trip-days";

type PlacePinProps = { map: Map; place: Place; labelSide?: LabelSide };

export function PlacePin({ map, place, labelSide }: PlacePinProps) {
  const { id, canEdit } = useTripPlan();
  const { selectedPlaceId, selectPlace } = useTripView();
  const { save } = useSave();
  const showToast = useToast();
  const [spot, showSpot] = useOptimistic<Spot>({
    latitude: place.latitude,
    longitude: place.longitude,
  });
  const isSelected = selectedPlaceId === place.id;
  const { name, dayNumber } = place;

  function putPinAt(newSpot: Spot, onSaved?: () => void) {
    save(
      () => {
        showSpot(newSpot);
        return movePin(id, place.id, newSpot);
      },
      { onSaved },
    );
  }

  function handleDragEnd(newSpot: Spot) {
    const oldSpot = spot;
    putPinAt(newSpot, () =>
      showToast({
        message: `Pin of ${name} moved`,
        action: { label: "Undo", onSelect: () => putPinAt(oldSpot) },
      }),
    );
  }

  return (
    <MapMarker
      map={map}
      spot={spot}
      anchor="bottom"
      isDraggable={canEdit && isSelected}
      isOnTop={isSelected}
      onDragEnd={handleDragEnd}
    >
      <button
        type="button"
        aria-label={`${getDayName(dayNumber)}, ${name}`}
        aria-pressed={isSelected}
        onClick={() => selectPlace(place.id)}
        className="relative block cursor-pointer"
      >
        <span className={cn("block origin-bottom", isSelected && "scale-120")}>
          <PinShape dayNumber={dayNumber} />
        </span>{" "}
        <span
          className={cn(
            "text-ink absolute top-1/2 flex w-max max-w-52 -translate-y-1/2 items-center gap-2 rounded-xl bg-white p-1 pr-3 font-sans text-sm font-bold shadow-md",
            labelSide === "left" ? "right-full" : "left-full",
            !labelSide && !isSelected && "hidden",
            isSelected && "bg-sun",
          )}
        >
          <PlacePicture kind={place.kind} className="size-9 rounded-lg" />
          <span className="truncate">{name}</span>
        </span>
      </button>
    </MapMarker>
  );
}
