"use client";

import { Skeleton } from "@/components/ui/skeleton";
import { LazyTripMap } from "@/features/map/lazy-trip-map";
import { DayFilter } from "@/features/plan/day-filter";
import { useIsNear } from "@/hooks/use-is-near";

export function PublicMap() {
  const { ref, isNear } = useIsNear();

  return (
    <div className="grid gap-5">
      <DayFilter />
      <div
        ref={ref}
        className="h-[min(560px,75dvh)] overflow-hidden rounded-3xl"
      >
        {isNear ? (
          <LazyTripMap isInsidePage />
        ) : (
          <Skeleton className="h-full rounded-none" />
        )}
      </div>
    </div>
  );
}
