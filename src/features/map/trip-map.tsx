"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map } from "maplibre-gl";
import { useEffect, useEffectEvent } from "react";
import { flyToPlace, showPlaces } from "@/features/map/map-camera";
import { MapProblem } from "@/features/map/map-problem";
import { MountainsButton } from "@/features/map/mountains-button";
import { NewPinPicker } from "@/features/map/new-pin-picker";
import { PlacePins } from "@/features/map/place-pins";
import { RouteLines } from "@/features/map/route-lines";
import { useMap } from "@/features/map/use-map";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";

export default function TripMap() {
  const { containerRef, map, hasProblem } = useMap();
  if (hasProblem) return <MapProblem />;

  return (
    <section aria-label="Trip map" className="bg-panel relative h-full">
      <div ref={containerRef} className="h-full" />
      {map && <MapContent map={map} />}
    </section>
  );
}

function MapContent({ map }: { map: Map }) {
  const { places } = useTripPlan();
  const { screen, selectedDay, selectedPlace } = useTripView();

  const shownPlaces = places.filter(
    ({ dayNumber }) => selectedDay === undefined || selectedDay === dayNumber,
  );

  const showDay = useEffectEvent(() => {
    map.resize();
    showPlaces(map, shownPlaces);
  });
  const showSelectedPlace = useEffectEvent(() => {
    const place = shownPlaces.find(({ id }) => id === selectedPlace?.id);
    if (place) flyToPlace(map, place);
  });

  useEffect(() => showDay(), [screen, selectedDay, places.length]);
  useEffect(() => showSelectedPlace(), [screen, selectedPlace]);

  return (
    <>
      <PlacePins map={map} places={shownPlaces} />
      <RouteLines map={map} />
      <MountainsButton map={map} />
      <NewPinPicker map={map} />
    </>
  );
}
