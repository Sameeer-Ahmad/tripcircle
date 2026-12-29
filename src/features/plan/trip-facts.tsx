"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { formatDriveTotal } from "@/lib/route-line";
import { formatCount } from "@/lib/text";
import { ideasDay } from "@/lib/trip-days";

export function TripFacts() {
  const { days, places } = useTripPlan();
  const plannedPlaces = places.filter(
    ({ dayNumber }) => dayNumber !== ideasDay,
  );

  return (
    <p className="text-muted">
      {formatCount(days.length, "day")},{" "}
      {formatCount(plannedPlaces.length, "place")}
      <DriveFacts />
    </p>
  );
}

function DriveFacts() {
  const { dayRoutes } = useTripPlan();
  const roads = dayRoutes?.flatMap(({ roads }) => roads ?? [null]);
  if (!roads?.some(Boolean)) return null;

  return `, ${formatDriveTotal(roads)} of driving`;
}
