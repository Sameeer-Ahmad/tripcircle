"use client";

import type { Map } from "maplibre-gl";
import { updatePhoto } from "@/features/album/photo-actions";
import { SpotPicker } from "@/features/map/spot-picker";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";

export function PhotoSpotPicker({ map }: { map: Map }) {
  const { id: tripId } = useTripPlan();
  const { photoForSpot, setPhotoForSpot } = useTripView();
  const { save } = useSave();
  if (!photoForSpot) return null;

  return (
    <SpotPicker
      map={map}
      text="Tap the map where you took the photo"
      onPick={(spot) => {
        setPhotoForSpot(undefined);
        save(() => updatePhoto(tripId, photoForSpot, spot));
      }}
      onCancel={() => setPhotoForSpot(undefined)}
    />
  );
}
