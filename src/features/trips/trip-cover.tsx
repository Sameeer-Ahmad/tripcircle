import { PhotoStub } from "@/components/ui/photo-stub";
import type { TripCardInfo } from "@/features/trips/trip-queries";
import { formatCount } from "@/lib/text";
import { formatCountdown } from "@/lib/trips";

export function TripCover({ trip }: { trip: TripCardInfo }) {
  const { name, cover, dates, dayCount, daysToGo } = trip;

  return (
    <header className="ticket-down sm:ticket flex flex-col rounded-3xl bg-white [--tear:7.5rem] sm:flex-row sm:[--tear:14rem]">
      <PhotoStub
        src={cover}
        sizes="(min-width: 640px) 400px, 100vw"
        priority
        className="h-30 sm:h-auto sm:w-56"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:min-h-44 sm:p-6">
        <h1 className="font-heading text-4xl leading-[0.95] font-extrabold wrap-anywhere">
          {name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-lg font-semibold">{dates}</p>
          {daysToGo !== undefined && (
            <p className="bg-action rounded-full px-3 py-0.5 text-sm font-bold text-white">
              {formatCountdown(daysToGo)}
            </p>
          )}
        </div>
        <p className="text-muted">{formatCount(dayCount, "day")}</p>
      </div>
    </header>
  );
}
