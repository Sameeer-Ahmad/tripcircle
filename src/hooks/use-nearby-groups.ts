import type { Map } from "maplibre-gl";
import { useEffect, useReducer } from "react";
import { groupNearbyPins } from "@/lib/pin-groups";

const groupDistance = 60;

type Spot = { latitude: number; longitude: number };

export function useNearbyGroups<Item extends Spot>(map: Map, items: Item[]) {
  const [, redraw] = useReducer((count: number) => count + 1, 0);

  useEffect(() => {
    map.on("moveend", redraw);
    return () => {
      map.off("moveend", redraw);
    };
  }, [map]);

  return groupNearbyPins(
    items,
    ({ longitude, latitude }) => map.project([longitude, latitude]),
    groupDistance,
  );
}
