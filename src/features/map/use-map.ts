import { Map, NavigationControl } from "maplibre-gl";
import { useEffect, useRef, useState } from "react";
import { mapStyle } from "@/features/map/map-style";

const middleOfIndia: [number, number] = [79, 22];

export function useMap() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [map, setMap] = useState<Map>();

  useEffect(() => {
    if (!containerRef.current) return;

    const newMap = new Map({
      container: containerRef.current,
      style: mapStyle,
      center: middleOfIndia,
      zoom: 4,
      maxPitch: 75,
      attributionControl: {
        compact: true,
        customAttribution:
          '<a href="https://www.geoapify.com/">Powered by Geoapify</a>',
      },
    });
    newMap.addControl(new NavigationControl(), "top-right");
    newMap.once("load", () => setMap(newMap));

    return () => {
      setMap(undefined);
      newMap.remove();
    };
  }, []);

  return { containerRef, map };
}
