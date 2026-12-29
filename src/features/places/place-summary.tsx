import { PlacePicture } from "@/features/places/place-picture";
import type { Place } from "@/features/plan/plan-queries";
import { formatTime } from "@/lib/dates";
import { getDayColor } from "@/lib/trip-days";

export function PlaceSummary({ place }: { place: Place }) {
  return (
    <span className="flex min-w-0 items-center gap-3 text-left sm:gap-4">
      <PlacePicture
        kind={place.kind}
        className="h-18 w-18 rounded-xl sm:h-21 sm:w-28"
      />
      <span className="min-w-0">
        {place.time && (
          <span
            style={{ color: getDayColor(place.dayNumber) }}
            className="block font-bold"
          >
            {formatTime(place.time)}
          </span>
        )}
        <span className="font-heading block text-xl leading-tight font-bold wrap-anywhere">
          {place.name}
        </span>
        <span className="text-muted line-clamp-2 text-sm">
          {place.note || place.address}
        </span>
      </span>
    </span>
  );
}
