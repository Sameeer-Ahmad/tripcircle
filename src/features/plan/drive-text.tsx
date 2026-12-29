"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { formatDrive } from "@/lib/route-line";

export function DriveText({ dayNumber }: { dayNumber: number }) {
  const { dayRoutes } = useTripPlan();
  const route = dayRoutes?.find((route) => route.dayNumber === dayNumber);
  if (!route?.stops.length) return null;
  if (!route.road) return <span>No road found</span>;

  return <span>{formatDrive(route.road)} by car</span>;
}
