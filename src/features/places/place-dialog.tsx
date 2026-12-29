"use client";

import { useState } from "react";
import { Dialog } from "@/components/ui/dialog";
import { addPlace, updatePlace } from "@/features/places/place-actions";
import { PlaceDetailsForm } from "@/features/places/place-details-form";
import type { PlaceDetails } from "@/features/places/place-schema";
import { PlaceSearch } from "@/features/places/place-search";
import type { Place } from "@/features/plan/plan-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView, type PlaceDraft } from "@/hooks/use-trip-view";
import type { FoundPlace } from "@/lib/geoapify";
import type { PlaceKind } from "@/lib/place-kinds";

export function PlaceDialog() {
  const { placeForm, setPlaceForm } = useTripView();
  const close = () => setPlaceForm(undefined);

  if (!placeForm) return null;
  if ("place" in placeForm)
    return <EditPlaceDialog place={placeForm.place} onClose={close} />;
  return <AddPlaceDialog draft={placeForm.draft} onClose={close} />;
}

type EditPlaceDialogProps = { place: Place; onClose: () => void };

function EditPlaceDialog({ place, onClose }: EditPlaceDialogProps) {
  const { id } = useTripPlan();

  return (
    <Dialog title="Change this place" onClose={onClose}>
      <PlaceDetailsForm
        place={{ ...place, kind: place.kind as PlaceKind }}
        submitLabel="Save"
        onSubmit={(details) => updatePlace(id, place.id, details)}
        onSaved={onClose}
      />
    </Dialog>
  );
}

type AddPlaceDialogProps = { draft: PlaceDraft; onClose: () => void };

function AddPlaceDialog({ draft, onClose }: AddPlaceDialogProps) {
  const { id } = useTripPlan();
  const { setDayForNewPin, setScreen } = useTripView();
  const { dayNumber, latitude, longitude } = draft;
  const hasPin = latitude !== undefined && longitude !== undefined;
  const [foundPlace, setFoundPlace] = useState<FoundPlace | undefined>(
    hasPin
      ? { name: "", address: "", kind: "other", latitude, longitude }
      : undefined,
  );

  function choosePlaceOnMap() {
    setDayForNewPin(dayNumber);
    setScreen("map");
    onClose();
  }

  if (!foundPlace)
    return (
      <Dialog title="Add a place" onClose={onClose}>
        <PlaceSearch onFound={setFoundPlace} onUseMap={choosePlaceOnMap} />
      </Dialog>
    );

  const newPlace: PlaceDetails = {
    ...foundPlace,
    dayNumber,
    time: "",
    note: "",
  };

  return (
    <Dialog title="Add a place" onClose={onClose}>
      <PlaceDetailsForm
        place={newPlace}
        submitLabel="Add place"
        onSubmit={(details) => addPlace(id, details)}
        onSaved={onClose}
      />
    </Dialog>
  );
}
