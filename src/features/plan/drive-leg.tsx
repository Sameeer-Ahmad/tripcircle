"use client";

import { Car } from "lucide-react";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { cn } from "@/lib/cn";
import { formatDrive } from "@/lib/route-line";
import { getRoadTo } from "@/lib/route-stops";

type DriveLegProps = {
  place: { id: string; dayNumber: number };
  className?: string;
};

export function DriveLeg({ place, className }: DriveLegProps) {
  const { places, dayRoutes } = useTripPlan();
  const route = dayRoutes?.find(
    ({ dayNumber }) => dayNumber === place.dayNumber,
  );
  const road = route && getRoadTo(place, places, route);
  if (road === undefined) return null;

  return (
    <p className={cn("text-muted flex items-center gap-2 text-sm", className)}>
      <Car className="size-4 shrink-0" aria-hidden />
      {road ? formatDrive(road) : "No road found"}
    </p>
  );
}
