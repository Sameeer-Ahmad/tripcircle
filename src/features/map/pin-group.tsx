"use client";

import type { Map } from "maplibre-gl";
import { showPlaces } from "@/features/map/map-camera";
import { MapMarker, type Spot } from "@/features/map/map-marker";
import { getDistanceInKm } from "@/lib/route-line";

const closestZoom = 18;
const sameSpotInKm = 0.02;

type PinGroupProps = {
  map: Map;
  spots: Spot[];
  noun: "places" | "photos";
  onSameSpot: () => void;
};

export function PinGroup({ map, spots, noun, onSameSpot }: PinGroupProps) {
  const [first, ...others] = spots;
  const isSameSpot = others.every(
    ({ longitude, latitude }) =>
      getDistanceInKm(
        [first.longitude, first.latitude],
        [longitude, latitude],
      ) < sameSpotInKm,
  );

  function openGroup() {
    if (isSameSpot) onSameSpot();
    else showPlaces(map, spots, closestZoom);
  }

  return (
    <MapMarker map={map} spot={first}>
      <button
        type="button"
        onClick={openGroup}
        className="bg-ink min-h-12 cursor-pointer rounded-full border-3 border-white px-4 font-sans text-base font-semibold text-white"
      >
        {spots.length} {noun}
      </button>
    </MapMarker>
  );
}
