"use client";

import type { Map } from "maplibre-gl";
import { Mountain } from "lucide-react";
import { useState } from "react";
import { tiltMap } from "@/features/map/map-camera";

export function MountainsButton({ map }: { map: Map }) {
  const [is3d, setIs3d] = useState(false);

  function handleClick() {
    tiltMap(map, !is3d);
    setIs3d(!is3d);
  }

  return (
    <button
      type="button"
      aria-pressed={is3d}
      onClick={handleClick}
      className="aria-pressed:bg-ink absolute top-3 left-3 flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 font-semibold shadow-md aria-pressed:text-white"
    >
      <Mountain className="size-5" aria-hidden />
      3D mountains
    </button>
  );
}
