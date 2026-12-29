"use client";

import type { Map } from "maplibre-gl";
import { showPlaces } from "@/features/map/map-camera";
import { MapMarker, type Spot } from "@/features/map/map-marker";

type PinGroupProps = { map: Map; spots: Spot[] };

export function PinGroup({ map, spots }: PinGroupProps) {
  return (
    <MapMarker map={map} spot={spots[0]}>
      <button
        type="button"
        onClick={() => showPlaces(map, spots)}
        className="bg-ink min-h-12 cursor-pointer rounded-full border-3 border-white px-4 font-sans text-base font-semibold text-white"
      >
        {spots.length} places
      </button>
    </MapMarker>
  );
}
