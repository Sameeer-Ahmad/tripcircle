"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { getPhotoDayName } from "@/lib/photos";
import { getPlacesOfDay } from "@/lib/place-order";
import { getDayColor, getDayName, ideasDay } from "@/lib/trip-days";

const allDaysColor = "#16191d";

type DayFilterProps = { items?: { id: string; dayNumber: number }[] };

export function DayFilter({ items }: DayFilterProps) {
  const { days, places, canEdit } = useTripPlan();
  const { selectedDay, selectDay } = useTripView();
  const hasOthers = getPlacesOfDay(items ?? places, ideasDay).length > 0;
  const getName = items ? getPhotoDayName : getDayName;
  const dayNumbers = days.map(({ dayNumber }) => dayNumber);
  if (hasOthers || (canEdit && !items)) dayNumbers.push(ideasDay);

  return (
    <div role="group" aria-label="Which day?" className="flex flex-wrap gap-2">
      {[undefined, ...dayNumbers].map((dayNumber) => {
        const isAllDays = dayNumber === undefined;
        const isSelected = selectedDay === dayNumber;
        const color = isAllDays ? allDaysColor : getDayColor(dayNumber);

        return (
          <button
            key={dayNumber ?? "all"}
            type="button"
            aria-pressed={isSelected}
            onClick={() => selectDay(dayNumber)}
            style={{
              borderColor: color,
              color: isSelected ? "white" : color,
              backgroundColor: isSelected ? color : "white",
            }}
            className="min-h-11 cursor-pointer rounded-full border-2 px-3.5 text-sm font-semibold"
          >
            {isAllDays ? "All days" : getName(dayNumber)}
          </button>
        );
      })}
    </div>
  );
}
