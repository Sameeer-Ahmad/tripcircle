"use client";

import type { Map } from "maplibre-gl";
import { PlaceGroup } from "@/features/map/place-group";
import { PlacePin } from "@/features/map/place-pin";
import type { Place } from "@/features/plan/plan-queries";
import { useNearbyGroups } from "@/hooks/use-nearby-groups";
import { useTripView } from "@/hooks/use-trip-view";
import { getLabelSides } from "@/lib/pin-labels";

type PlacePinsProps = { map: Map; places: Place[] };

export function PlacePins({ map, places }: PlacePinsProps) {
  const { selectedPlace } = useTripView();
  const isSelected = ({ id }: Place) => id === selectedPlace?.id;
  const groups = [
    ...places.filter(isSelected).map((place) => [place]),
    ...useNearbyGroups(
      map,
      places.filter((place) => !isSelected(place)),
    ),
  ];
  const pins = groups.map(([{ name, longitude, latitude }, ...others]) => ({
    spot: map.project([longitude, latitude]),
    name: others.length ? undefined : name,
  }));
  const labelSides = getLabelSides(pins, map.getContainer().clientWidth);

  return groups.map((group, index) =>
    group.length === 1 ? (
      <PlacePin
        key={group[0].id}
        map={map}
        place={group[0]}
        labelSide={labelSides[index]}
      />
    ) : (
      <PlaceGroup key={group[0].id} map={map} places={group} />
    ),
  );
}
