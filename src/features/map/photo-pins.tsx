"use client";

import type { Map } from "maplibre-gl";
import { TripPhoto } from "@/features/album/trip-photo";
import { MapMarker, type Spot } from "@/features/map/map-marker";
import { PinGroup } from "@/features/map/pin-group";
import type { Photo } from "@/features/plan/plan-queries";
import { useNearbyGroups } from "@/hooks/use-nearby-groups";
import { useTripView } from "@/hooks/use-trip-view";

type PhotoPinsProps = { map: Map; photos: (Photo & Spot)[] };

export function PhotoPins({ map, photos }: PhotoPinsProps) {
  const { openPhoto } = useTripView();

  return useNearbyGroups(map, photos).map((group) => {
    const [photo] = group;
    if (group.length > 1)
      return (
        <PinGroup
          key={photo.id}
          map={map}
          spots={group}
          noun="photos"
          onSameSpot={() => openPhoto(photo.id)}
        />
      );

    return (
      <MapMarker key={photo.id} map={map} spot={photo}>
        <button
          type="button"
          onClick={() => openPhoto(photo.id)}
          className="block cursor-pointer rounded-full border-3 border-white shadow-md"
        >
          <TripPhoto
            photo={photo}
            className="bg-panel size-14 rounded-full object-cover"
          />
        </button>
      </MapMarker>
    );
  });
}
