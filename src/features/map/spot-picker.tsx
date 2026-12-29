"use client";

import type { LngLat, Map, MapMouseEvent } from "maplibre-gl";
import { useEffect, useEffectEvent } from "react";
import type { Spot } from "@/features/map/map-marker";

type SpotPickerProps = {
  map: Map;
  text: string;
  onPick: (spot: Spot) => void;
  onCancel: () => void;
};

export function SpotPicker({ map, text, onPick, onCancel }: SpotPickerProps) {
  const pick = useEffectEvent((position: LngLat) => {
    const { lat, lng } = position.wrap();
    onPick({ latitude: lat, longitude: lng });
  });

  useEffect(() => {
    const canvas = map.getCanvas();
    const pickSpot = ({ lngLat }: MapMouseEvent) => pick(lngLat);
    const pickMiddle = ({ key }: KeyboardEvent) => {
      if (key === "Enter") pick(map.getCenter());
    };

    canvas.style.cursor = "crosshair";
    map.once("click", pickSpot);
    canvas.addEventListener("keydown", pickMiddle);
    return () => {
      canvas.style.cursor = "";
      map.off("click", pickSpot);
      canvas.removeEventListener("keydown", pickMiddle);
    };
  }, [map]);

  return (
    <div
      role="status"
      className="absolute inset-x-4 top-4 mx-auto flex max-w-md items-center justify-between gap-3 rounded-full bg-white py-1.5 pr-1.5 pl-5 font-semibold shadow-lg"
    >
      <span>
        {text}
        <span className="sr-only">
          , or press Enter on the map to take its middle
        </span>
      </span>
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
