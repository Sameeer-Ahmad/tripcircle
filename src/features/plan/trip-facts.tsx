"use client";

import { Suspense, use } from "react";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { addUpDrives, formatDriveTime } from "@/lib/route-line";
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
      <Suspense>
        <DriveFacts />
      </Suspense>
    </p>
  );
}

function DriveFacts() {
  const { dayRoutes } = useTripPlan();
  const roads = use(dayRoutes).flatMap(({ road }) => road ?? []);
  if (!roads.length) return null;

  const { kilometres, minutes } = addUpDrives(roads);
  return `, ${kilometres} km, ${formatDriveTime(minutes)} of driving`;
}
