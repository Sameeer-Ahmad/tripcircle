import { Map, NavigationControl } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { mapStyle } from "@/features/map/map-style";

const middleOfIndia: [number, number] = [79, 22];

function createMap(container: HTMLElement, isInsidePage: boolean) {
  try {
    return new Map({
      container,
      style: mapStyle,
      center: middleOfIndia,
      zoom: 4,
      maxPitch: 75,
      cooperativeGestures: isInsidePage,
      attributionControl: {
        compact: true,
        customAttribution:
          '<a href="https://www.geoapify.com/">Powered by Geoapify</a>',
      },
    });
  } catch {
    return undefined;
  }
}

type MapOptions = { isInsidePage: boolean };

export function useMap({ isInsidePage }: MapOptions) {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<Map>();
  const [hasProblem, setHasProblem] = useState(false);

  useEffect(() => {
    if (!containerRef.current) return;

    const newMap = createMap(containerRef.current, isInsidePage);
    if (!newMap) return setHasProblem(true);

    newMap.addControl(new NavigationControl(), "top-right");
    newMap.once("style.load", () => setMap(newMap));

    return () => {
      setMap(undefined);
      newMap.remove();
    };
  }, [isInsidePage]);

  return { containerRef, map, hasProblem };
}
