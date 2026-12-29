"use client";

import "maplibre-gl/dist/maplibre-gl.css";
import type { Map } from "maplibre-gl";
import { useSelectedLayoutSegment } from "next/navigation";
import { useEffect, useEffectEvent } from "react";
import { flyToPlace, showPlaces } from "@/features/map/map-camera";
import { MapProblem } from "@/features/map/map-problem";
import { MountainsButton } from "@/features/map/mountains-button";
import { NewPinPicker } from "@/features/map/new-pin-picker";
import { PhotoPins } from "@/features/map/photo-pins";
import { PhotoSpotPicker } from "@/features/map/photo-spot-picker";
import { PlacePins } from "@/features/map/place-pins";
import { RouteLines } from "@/features/map/route-lines";
import { useMap } from "@/features/map/use-map";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { isOnMap } from "@/lib/photos";

type TripMapProps = { isInsidePage?: boolean };

export default function TripMap({ isInsidePage = false }: TripMapProps) {
  const { containerRef, map, hasProblem } = useMap({ isInsidePage });
  if (hasProblem) return <MapProblem />;

  return (
    <section aria-label="Trip map" className="bg-panel relative h-full">
      <div ref={containerRef} className="h-full" />
      {map && <MapContent map={map} />}
    </section>
  );
}

function MapContent({ map }: { map: Map }) {
  const { places, photos } = useTripPlan();
  const { screen, selectedDay, selectedPlace } = useTripView();
  const isAlbum = useSelectedLayoutSegment() === "album";

  const isShown = ({ dayNumber }: { dayNumber: number }) =>
    selectedDay === undefined || selectedDay === dayNumber;
  const shownPlaces = places.filter(isShown);
  const shownPhotos = photos.filter(isOnMap).filter(isShown);
  const pinCount = isAlbum ? shownPhotos.length : places.length;

  const showDay = useEffectEvent(() => {
    map.resize();
    showPlaces(map, isAlbum ? shownPhotos : shownPlaces);
  });
  const showSelectedPlace = useEffectEvent(() => {
    const place = shownPlaces.find(({ id }) => id === selectedPlace?.id);
    if (place) flyToPlace(map, place);
  });

  useEffect(() => showDay(), [screen, selectedDay, isAlbum, pinCount]);
  useEffect(() => showSelectedPlace(), [screen, selectedPlace]);

  return (
    <>
      {isAlbum ? (
        <PhotoPins map={map} photos={shownPhotos} />
      ) : (
        <PlacePins map={map} places={shownPlaces} />
      )}
      <RouteLines map={map} />
      <MountainsButton map={map} />
      <NewPinPicker map={map} />
      <PhotoSpotPicker map={map} />
    </>
  );
}
