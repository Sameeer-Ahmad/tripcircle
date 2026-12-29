"use client";

import { Minus, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { setDayCount } from "@/features/plan/day-actions";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getPlacesOfDay } from "@/lib/place-order";
import { maxTripDays } from "@/lib/trips";

export function DayCountButtons() {
  const { id, days, places, canEdit, hasEndDate } = useTripPlan();
  const { isSaving, save } = useSave();
  const showToast = useToast();
  const dayCount = days.length;

  if (!canEdit || hasEndDate) return null;

  function removeLastDay() {
    const hasPlaces = getPlacesOfDay(places, dayCount).length > 0;
    save(() => setDayCount(id, dayCount - 1), {
      onSaved: () => {
        if (hasPlaces)
          showToast({ message: "Its places are now in Ideas for later" });
      },
    });
  }

  return (
    <div className="flex flex-wrap gap-3">
      {dayCount < maxTripDays && (
        <Button
          variant="outline"
          disabled={isSaving}
          onClick={() => save(() => setDayCount(id, dayCount + 1))}
        >
          <Plus className="size-5" aria-hidden />
          Add a day
        </Button>
      )}
      {dayCount > 1 && (
        <Button variant="outline" disabled={isSaving} onClick={removeLastDay}>
          <Minus className="size-5" aria-hidden />
          Remove day {dayCount}
        </Button>
      )}
    </div>
  );
}
