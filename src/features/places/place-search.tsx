"use client";

import { MapPinPlus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { PlacePicture } from "@/features/places/place-picture";
import { usePlaceSearch } from "@/hooks/use-place-search";
import { useTripPlan } from "@/hooks/use-trip-plan";
import type { FoundPlace } from "@/lib/geoapify";

type PlaceSearchProps = {
  onFound: (place: FoundPlace) => void;
  onUseMap: () => void;
};

export function PlaceSearch({ onFound, onUseMap }: PlaceSearchProps) {
  const { places } = useTripPlan();
  const [text, setText] = useState("");
  const lastPlace = places.at(-1);
  const near = lastPlace
    ? `${lastPlace.longitude.toFixed(1)},${lastPlace.latitude.toFixed(1)}`
    : "";
  const search = usePlaceSearch(text, near);

  function getMessage() {
    if (search.isSearching) return "Searching...";
    if (search.problem) return search.problem;
    if (search.hasNoResults) return "Nothing found. Try another name.";
    return "";
  }

  return (
    <div className="grid grid-cols-1 content-start gap-4 px-6 pt-2 pb-6">
      <TextField
        label="Search for a place"
        type="search"
        placeholder="Hadimba Temple"
        autoComplete="off"
        maxLength={100}
        value={text}
        onChange={(event) => setText(event.target.value)}
      />
      <p role="status" className="text-muted empty:hidden">
        {getMessage()}
      </p>
      {search.places.length > 0 && (
        <ul className="grid grid-cols-1 gap-1">
          {search.places.map((place) => (
            <li key={`${place.latitude},${place.longitude}`}>
              <button
                type="button"
                onClick={() => onFound(place)}
                className="hover:bg-panel focus-visible:bg-panel flex w-full cursor-pointer items-center gap-3 rounded-2xl p-2 text-left"
              >
                <PlacePicture
                  kind={place.kind}
                  className="h-11 w-14 rounded-lg"
                />
                <span className="min-w-0">
                  <span className="block font-bold">{place.name}</span>
                  <span className="text-muted block truncate text-sm">
                    {place.address}
                  </span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <Button variant="outline" onClick={onUseMap}>
        <MapPinPlus className="size-5" aria-hidden />
        Put a pin on the map myself
      </Button>
    </div>
  );
}
