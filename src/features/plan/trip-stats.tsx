"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { addUpDrives, formatDistance, formatDriveTime } from "@/lib/route-line";

export function TripStats() {
  const { days, places } = useTripPlan();

  return (
    <dl className="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-[repeat(4,auto)] sm:justify-between">
      <DriveStats />
      <Stat label="Places" value={places.length} />
      <Stat label="Days" value={days.length} />
    </dl>
  );
}

function DriveStats() {
  const { dayRoutes } = useTripPlan();
  const roads = dayRoutes?.flatMap(({ roads }) => roads ?? [null]);
  const drive = roads && addUpDrives(roads);
  const atLeast = drive?.isComplete === false ? ", at least" : "";

  return (
    <>
      <Stat
        label={`On the road${atLeast}`}
        value={drive ? formatDistance(drive.kilometres) : "..."}
      />
      <Stat
        label={`Driving${atLeast}`}
        value={drive ? formatDriveTime(drive.minutes) : "..."}
      />
    </>
  );
}

function Stat({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="flex flex-col-reverse justify-end">
      <dt className="text-lg">{label}</dt>
      <dd className="font-heading text-3xl leading-tight font-extrabold sm:whitespace-nowrap lg:text-6xl">
        {value}
      </dd>
    </div>
  );
}
