"use client";

import type { Map } from "maplibre-gl";
import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { PinGroup } from "@/features/map/pin-group";
import { PlaceSummary } from "@/features/places/place-summary";
import type { Place } from "@/features/plan/plan-queries";
import { useTripView } from "@/hooks/use-trip-view";
import { getDayName } from "@/lib/trip-days";

type PlaceGroupProps = { map: Map; places: Place[] };

export function PlaceGroup({ map, places }: PlaceGroupProps) {
  const { selectPlace } = useTripView();
  const [isListOpen, setIsListOpen] = useState(false);

  function choosePlace(place: Place) {
    setIsListOpen(false);
    selectPlace(place);
  }

  return (
    <>
      <PinGroup
        map={map}
        spots={places}
        noun="places"
        onSameSpot={() => setIsListOpen(true)}
      />
      {isListOpen && (
        <Dialog
          title="Places at this spot"
          onClose={() => setIsListOpen(false)}
        >
          <ul className="grid gap-2 overflow-y-auto px-4 pb-5">
            {places.map((place) => (
              <li key={place.id}>
                <button
                  type="button"
                  onClick={() => choosePlace(place)}
                  className="hover:bg-panel w-full cursor-pointer rounded-xl p-2"
                >
                  <span className="text-muted block text-left text-sm font-semibold">
                    {getDayName(place.dayNumber)}
                  </span>
                  <PlaceSummary place={place} />
                </button>
              </li>
            ))}
          </ul>
        </Dialog>
      )}
    </>
  );
}
