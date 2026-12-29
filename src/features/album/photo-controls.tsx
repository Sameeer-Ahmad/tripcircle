"use client";

import { Eye, EyeOff, MapPin, MapPinOff, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu } from "@/components/ui/menu";
import { SelectField } from "@/components/ui/select-field";
import { deletePhoto, updatePhoto } from "@/features/album/photo-actions";
import type { PhotoChanges } from "@/features/album/photo-schema";
import type { Photo } from "@/features/plan/plan-queries";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { getPhotoDayName, isOnMap, noDay } from "@/lib/photos";

export function PhotoControls({ photo }: { photo: Photo }) {
  const { id: tripId, days } = useTripPlan();
  const { openPhoto, setPhotoForSpot, setScreen } = useTripView();
  const { isSaving, save } = useSave();
  const [isDeleting, setIsDeleting] = useState(false);
  const { isPublic } = photo;

  function change(changes: PhotoChanges) {
    save(() => updatePhoto(tripId, photo.id, changes));
  }

  function chooseSpot() {
    openPhoto(undefined);
    setPhotoForSpot(photo.id);
    setScreen("map");
  }

  const mapItems = [
    {
      label: isOnMap(photo) ? "Change the place" : "Put on the map",
      icon: MapPin,
      onSelect: chooseSpot,
    },
  ];
  if (isOnMap(photo))
    mapItems.push({
      label: "Remove from the map",
      icon: MapPinOff,
      onSelect: () => change({ latitude: null, longitude: null }),
    });

  return (
    <div className="flex items-end gap-2">
      <div className="min-w-0 flex-1">
        <SelectField
          label="Day"
          disabled={isSaving}
          value={photo.dayNumber}
          onChange={(event) =>
            change({ dayNumber: Number(event.target.value) })
          }
        >
          {[...days.map(({ dayNumber }) => dayNumber), noDay].map(
            (dayNumber) => (
              <option key={dayNumber} value={dayNumber}>
                {getPhotoDayName(dayNumber)}
              </option>
            ),
          )}
        </SelectField>
      </div>
      <Menu
        label="More for this photo"
        items={[
          ...mapItems,
          {
            label: isPublic
              ? "Hide from the public page"
              : "Show on the public page",
            icon: isPublic ? EyeOff : Eye,
            onSelect: () => change({ isPublic: !isPublic }),
          },
          {
            label: "Delete",
            icon: Trash2,
            onSelect: () => setIsDeleting(true),
          },
        ]}
      />
      {isDeleting && (
        <ConfirmDialog
          title="Delete this photo?"
          confirmLabel="Yes, delete"
          cancelLabel="Keep it"
          onConfirm={() => save(() => deletePhoto(tripId, photo.id))}
          onClose={() => setIsDeleting(false)}
        >
          It is deleted for everyone in the trip.
        </ConfirmDialog>
      )}
    </div>
  );
}
