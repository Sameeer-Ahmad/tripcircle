import { LngLatBounds, type Map } from "maplibre-gl";

type Spot = { latitude: number; longitude: number };

const maxZoom = 14;
const placeZoom = 13;
const padding = { top: 112, right: 80, bottom: 80, left: 80 };

function getDuration() {
  const wantsNoMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  return wantsNoMotion ? 0 : 1000;
}

export function showPlaces(map: Map, places: Spot[]) {
  if (!places.length) return;

  const bounds = new LngLatBounds();
  for (const { longitude, latitude } of places)
    bounds.extend([longitude, latitude]);
  map.fitBounds(bounds, { padding, maxZoom, duration: getDuration() });
}

export function flyToPlace(map: Map, { longitude, latitude }: Spot) {
  map.flyTo({
    center: [longitude, latitude],
    zoom: Math.max(map.getZoom(), placeZoom),
    duration: getDuration(),
  });
}

export function tiltMap(map: Map, is3d: boolean) {
  map.setTerrain(is3d ? { source: "ground", exaggeration: 1.3 } : null);
  map.easeTo({
    pitch: is3d ? 65 : 0,
    bearing: 0,
    duration: getDuration(),
  });
}
