"use client";

import type { Map, MapMouseEvent } from "maplibre-gl";
import { useEffect, useEffectEvent } from "react";
import type { Spot } from "@/features/map/map-marker";

type SpotPickerProps = {
  map: Map;
  text: string;
  onPick: (spot: Spot) => void;
  onCancel: () => void;
};

export function SpotPicker({ map, text, onPick, onCancel }: SpotPickerProps) {
  const handleClick = useEffectEvent(({ lngLat }: MapMouseEvent) =>
    onPick({ latitude: lngLat.lat, longitude: lngLat.lng }),
  );

  useEffect(() => {
    const pickSpot = (event: MapMouseEvent) => handleClick(event);

    map.getCanvas().style.cursor = "crosshair";
    map.once("click", pickSpot);
    return () => {
      map.getCanvas().style.cursor = "";
      map.off("click", pickSpot);
    };
  }, [map]);

  return (
    <div
      role="status"
      className="absolute inset-x-4 top-4 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-5 font-semibold shadow-lg"
    >
      {text}
      <button
        type="button"
        onClick={onCancel}
        className="bg-panel min-h-11 cursor-pointer rounded-full px-4"
      >
        Cancel
      </button>
    </div>
  );
}
