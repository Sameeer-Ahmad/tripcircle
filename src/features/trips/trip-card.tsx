import { PhotoStub } from "@/components/ui/photo-stub";
import { PickDatesButton } from "@/features/trips/pick-dates-button";
import { TripMenu } from "@/features/trips/trip-menu";
import { TripName } from "@/features/trips/trip-name";
import type { TripCardInfo } from "@/features/trips/trip-queries";
import { formatCount } from "@/lib/text";
import { formatCountdown } from "@/lib/trips";

type TripCardProps = { trip: TripCardInfo; color: string };

export function TripCard({ trip, color }: TripCardProps) {
  const { cover, dates, daysToGo, placeCount, startDate } = trip;

  return (
    <article className="ticket relative flex h-full min-h-60 rounded-3xl bg-white [--tear:7rem] sm:[--tear:9rem]">
      <PhotoStub src={cover} sizes="400px" className="w-28 sm:w-36" />
      <div className="flex min-w-0 flex-1 flex-col items-start justify-between gap-4 p-5">
        <div className="w-full">
          <div className="flex items-start justify-between gap-2">
            <TripName trip={trip} className="pt-2 text-2xl" />
            <TripMenu trip={trip} />
          </div>
          <p className="text-muted mt-1">
            {dates}
            <span className="block">{formatCount(placeCount, "place")}</span>
          </p>
        </div>
        {daysToGo !== undefined && (
          <p
            style={{ backgroundColor: color }}
            className="rounded-full px-4 py-1.5 font-bold text-white"
          >
            {formatCountdown(daysToGo)}
          </p>
        )}
        {!startDate && <PickDatesButton trip={trip} color={color} />}
      </div>
    </article>
  );
}
