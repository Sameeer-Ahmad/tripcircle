"use client";

import { Car } from "lucide-react";
import { Suspense, use } from "react";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { cn } from "@/lib/cn";
import { getPlacesOfDay } from "@/lib/place-order";
import { formatDrive } from "@/lib/route-line";
import { getLegTo } from "@/lib/route-stops";

type DriveLegProps = {
  place: { id: string; dayNumber: number };
  className?: string;
};

export function DriveLeg(props: DriveLegProps) {
  return (
    <Suspense>
      <DriveToPlace {...props} />
    </Suspense>
  );
}

function DriveToPlace({ place, className }: DriveLegProps) {
  const { places, dayRoutes } = useTripPlan();
  const { dayNumber } = place;
  const route = use(dayRoutes).find((route) => route.dayNumber === dayNumber);
  const leg = getLegTo(
    place.id,
    getPlacesOfDay(places, dayNumber),
    route?.road?.legs ?? [],
  );
  if (!leg) return null;

  return (
    <p className={cn("text-muted flex items-center gap-2 text-sm", className)}>
      <Car className="size-4 shrink-0" aria-hidden />
      {formatDrive(leg)}
    </p>
  );
}
