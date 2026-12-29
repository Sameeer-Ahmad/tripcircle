"use client";

import { Images } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { AddPhotos } from "@/features/album/add-photos";
import { AlbumDay } from "@/features/album/album-day";
import { TripPhoto } from "@/features/album/trip-photo";
import { DayFilter } from "@/features/plan/day-filter";
import type { Photo } from "@/features/plan/plan-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { cn } from "@/lib/cn";
import { noDay } from "@/lib/photos";
import { getPlacesOfDay } from "@/lib/place-order";

export function PhotoAlbum() {
  const { days, photos, canEdit } = useTripPlan();
  const { selectedDay } = useTripView();

  const shownDays = [...days, { dayNumber: noDay }].filter(
    ({ dayNumber }) =>
      (selectedDay === undefined || selectedDay === dayNumber) &&
      getPlacesOfDay(photos, dayNumber).length > 0,
  );

  return (
    <div className="grid gap-5">
      <p className="text-lg">
        Keep the photos of the trip here and see on the map where you took them.
      </p>
      {canEdit && <AddPhotos />}
      {photos.length > 0 ? (
        <DayFilter items={photos} />
      ) : (
        <EmptyState
          icon={Images}
          title="No photos yet"
          description="Photos with a place show up on the map by themselves. You can put the others there by hand."
        />
      )}
      {photos.length > 0 && !shownDays.length && (
        <p>No photos of this day yet.</p>
      )}
      {shownDays.map(({ dayNumber }) => (
        <section key={dayNumber}>
          <AlbumDay dayNumber={dayNumber}>
            <PhotoGrid photos={getPlacesOfDay(photos, dayNumber)} />
          </AlbumDay>
        </section>
      ))}
    </div>
  );
}

function PhotoGrid({ photos }: { photos: Photo[] }) {
  const { openPhoto } = useTripView();
  const hasLargePhoto = photos.length > 2;

  return (
    <ul className="grid grid-cols-3 gap-1.5 overflow-hidden rounded-2xl">
      {photos.map((photo, index) => (
        <li
          key={photo.id}
          className={cn(
            hasLargePhoto && index === 0 && "col-span-2 row-span-2",
          )}
        >
          <button
            type="button"
            onClick={() => openPhoto(photo.id)}
            className="block size-full cursor-pointer -outline-offset-4 transition hover:opacity-85"
          >
            <TripPhoto
              photo={photo}
              className="bg-panel aspect-square size-full object-cover"
            />
          </button>
        </li>
      ))}
    </ul>
  );
}
