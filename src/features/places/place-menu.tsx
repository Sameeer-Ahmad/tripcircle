"use client";

import { ExternalLink, Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu } from "@/components/ui/menu";
import { deletePlace } from "@/features/places/place-actions";
import type { Place } from "@/features/plan/plan-queries";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";

function openGoogleMaps({ latitude, longitude }: Place) {
  const query = `${latitude},${longitude}`;
  const url = `https://www.google.com/maps/search/?api=1&query=${query}`;
  window.open(url, "_blank", "noopener");
}

export function PlaceMenu({ place }: { place: Place }) {
  const { id, canEdit } = useTripPlan();
  const { setPlaceForm } = useTripView();
  const { save } = useSave();
  const showToast = useToast();
  const [isDeleting, setIsDeleting] = useState(false);

  const openMaps = {
    label: "Open in Google Maps",
    icon: ExternalLink,
    onSelect: () => openGoogleMaps(place),
  };
  const changes = [
    { label: "Edit", icon: Pencil, onSelect: () => setPlaceForm({ place }) },
    { label: "Delete", icon: Trash2, onSelect: () => setIsDeleting(true) },
  ];

  function handleDelete() {
    save(() => deletePlace(id, place.id), {
      onSaved: () => showToast({ message: `${place.name} deleted` }),
    });
  }

  return (
    <>
      <Menu
        label={`More for ${place.name}`}
        items={canEdit ? [openMaps, ...changes] : [openMaps]}
      />
      {isDeleting && (
        <ConfirmDialog
          title={`Delete ${place.name}?`}
          confirmLabel="Yes, delete"
          cancelLabel="Keep it"
          onConfirm={handleDelete}
          onClose={() => setIsDeleting(false)}
        >
          It goes away from the list and the map.
        </ConfirmDialog>
      )}
    </>
  );
}
