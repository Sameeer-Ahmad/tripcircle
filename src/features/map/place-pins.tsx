"use client";

import type { Map } from "maplibre-gl";
import { PinGroup } from "@/features/map/pin-group";
import { PlacePin } from "@/features/map/place-pin";
import type { Place } from "@/features/plan/plan-queries";
import { useNearbyGroups } from "@/hooks/use-nearby-groups";
import { getLabelSides } from "@/lib/pin-labels";

type PlacePinsProps = { map: Map; places: Place[] };

export function PlacePins({ map, places }: PlacePinsProps) {
  const groups = useNearbyGroups(map, places);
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
      <PinGroup key={group[0].id} map={map} spots={group} />
    ),
  );
}
