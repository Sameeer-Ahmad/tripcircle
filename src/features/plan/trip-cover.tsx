"use client";

import Link from "next/link";
import { PhotoStub } from "@/components/ui/photo-stub";
import { TripFacts } from "@/features/plan/trip-facts";
import { ShareButton } from "@/features/public-trips/share-button";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { formatCountdown } from "@/lib/trips";

export function TripCover() {
  const { id, name, startDate, dates, daysToGo, cover, isOwner, canEdit } =
    useTripPlan();

  return (
    <header className="ticket-down sm:ticket flex flex-col rounded-3xl bg-white [--tear:7.5rem] sm:flex-row sm:[--tear:14rem]">
      <PhotoStub
        src={cover}
        sizes="(min-width: 640px) 400px, 100vw"
        priority
        className="h-30 sm:h-auto sm:w-56"
      >
        {isOwner && <ShareButton />}
      </PhotoStub>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-2 p-4 sm:min-h-44 sm:p-6">
        <h1 className="font-heading text-4xl leading-[0.95] font-extrabold wrap-anywhere">
          {name}
        </h1>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
          <p className="text-lg font-semibold">{dates}</p>
          {!startDate && canEdit && (
            <Link
              href={`/trips/${id}/votes`}
              className="bg-sun/45 hover:bg-sun inline-flex min-h-9 items-center rounded-full px-3 text-sm font-bold"
            >
              Find dates together
            </Link>
          )}
          {daysToGo !== undefined && (
            <p className="bg-action rounded-full px-3 py-0.5 text-sm font-bold text-white">
              {formatCountdown(daysToGo)}
            </p>
          )}
        </div>
        <TripFacts />
      </div>
    </header>
  );
}
