"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { formatDriveTotal } from "@/lib/route-line";

export function DriveText({ dayNumber }: { dayNumber: number }) {
  const { dayRoutes } = useTripPlan();
  const route = dayRoutes?.find((route) => route.dayNumber === dayNumber);
  if (!route?.stops.length) return null;

  const { roads } = route;
  if (!roads) return <span>The driving time didn&apos;t load</span>;
  if (!roads.some(Boolean)) return <span>No road found</span>;
  return (
    <span className="inline-block first-letter:uppercase">
      {formatDriveTotal(roads)} by car
    </span>
  );
}
