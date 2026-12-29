"use client";

import type { Map } from "maplibre-gl";
import { SpotPicker } from "@/features/map/spot-picker";
import { useTripView } from "@/hooks/use-trip-view";

export function NewPinPicker({ map }: { map: Map }) {
  const { dayForNewPin, setDayForNewPin, setPlaceForm } = useTripView();
  if (dayForNewPin === undefined) return null;

  return (
    <SpotPicker
      map={map}
      text="Tap the map where the place is"
      onPick={(spot) => {
        setDayForNewPin(undefined);
        setPlaceForm({ draft: { ...spot, dayNumber: dayForNewPin } });
      }}
      onCancel={() => setDayForNewPin(undefined)}
    />
  );
}
