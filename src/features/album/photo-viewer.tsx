"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { Dialog } from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import { PhotoControls } from "@/features/album/photo-controls";
import { TripPhoto } from "@/features/album/trip-photo";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { getPhotoDayName, isOnMap } from "@/lib/photos";

export function PhotoViewer() {
  const { photos, canEdit } = useTripPlan();
  const { openPhotoId, openPhoto } = useTripView();
  const index = photos.findIndex(({ id }) => id === openPhotoId);
  if (index === -1) return null;

  const photo = photos[index];
  const photoBefore = photos.at(index - 1);
  const nextPhoto = photos[index + 1] ?? photos[0];

  return (
    <Dialog
      title={getPhotoDayName(photo.dayNumber)}
      onClose={() => openPhoto(undefined)}
    >
      <div className="grid min-h-0 grid-cols-1 gap-3 overflow-y-auto px-6 pb-6">
        <TripPhoto
          key={photo.id}
          photo={photo}
          className="bg-panel h-[45dvh] w-full rounded-2xl object-contain"
        />
        <div className="flex items-center gap-1">
          <p className="text-muted min-w-0 flex-1 wrap-anywhere">
            Added by {photo.addedBy.name}
            {!isOnMap(photo) && ", not on the map yet"}
          </p>
          <IconButton
            label="Photo before"
            icon={ChevronLeft}
            onClick={() => openPhoto(photoBefore?.id)}
          />
          <IconButton
            label="Next photo"
            icon={ChevronRight}
            onClick={() => openPhoto(nextPhoto.id)}
          />
        </div>
        {canEdit && <PhotoControls photo={photo} />}
      </div>
    </Dialog>
  );
}
