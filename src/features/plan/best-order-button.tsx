"use client";

import { Route } from "lucide-react";
import { orderDay, sortDay } from "@/features/plan/order-actions";
import type { Place } from "@/features/plan/plan-queries";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { staysInPlace } from "@/lib/place-order";
import { getDayName } from "@/lib/trip-days";

type BestOrderButtonProps = { dayNumber: number; places: Place[] };

export function BestOrderButton({ dayNumber, places }: BestOrderButtonProps) {
  const { id } = useTripPlan();
  const { isSaving, save } = useSave();
  const showToast = useToast();
  const openPlaces = places.filter(
    (place, position) => !staysInPlace(place, position),
  );

  if (openPlaces.length < 2) return null;

  function sortPlaces() {
    const oldOrder = places.map((place) => place.id);
    save(() => sortDay(id, dayNumber), {
      onSaved: () =>
        showToast({
          message: `Sorted ${getDayName(dayNumber)} for the shortest drive. The first place and places with a time stayed.`,
          action: {
            label: "Undo",
            onSelect: () => save(() => orderDay(id, dayNumber, oldOrder)),
          },
        }),
      onProblem: (message) => showToast({ message }),
    });
  }

  return (
    <button
      type="button"
      disabled={isSaving}
      onClick={sortPlaces}
      className="hover:bg-panel inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full px-3 font-semibold disabled:cursor-wait disabled:opacity-60"
    >
      <Route className="size-5" aria-hidden />
      Best order
    </button>
  );
}
