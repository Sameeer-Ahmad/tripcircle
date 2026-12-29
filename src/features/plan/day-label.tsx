"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { getDayColor, getDayName } from "@/lib/trip-days";

type DayLabelProps = { dayNumber: number; nameWithoutDay: string };

export function DayLabel({ dayNumber, nameWithoutDay }: DayLabelProps) {
  const { days } = useTripPlan();
  const day = days.find((day) => day.dayNumber === dayNumber);

  if (!day)
    return (
      <h2 className="font-heading text-3xl font-extrabold">{nameWithoutDay}</h2>
    );

  return (
    <div className="flex items-center gap-3">
      <span
        aria-hidden
        style={{ backgroundColor: getDayColor(dayNumber) }}
        className="font-heading grid size-12 shrink-0 place-items-center rounded-xl text-3xl font-extrabold text-white"
      >
        {dayNumber}
      </span>
      <div className="min-w-0">
        <h2 className="font-heading text-2xl leading-tight font-extrabold wrap-anywhere">
          {day.title || getDayName(dayNumber)}
        </h2>
        {day.date && <p>{day.date}</p>}
      </div>
    </div>
  );
}
