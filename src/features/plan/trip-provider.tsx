"use client";

import { useOptimistic, useState, type ReactNode } from "react";
import { movePlace } from "@/features/places/place-actions";
import type { Place, TripPlan } from "@/features/plan/plan-queries";
import { useSave } from "@/hooks/use-save";
import { TripPlanContext } from "@/hooks/use-trip-plan";
import { TripViewContext, type OpenPlaceForm } from "@/hooks/use-trip-view";
import { applyMove, type PlaceMove } from "@/lib/place-order";

type TripProviderProps = { plan: TripPlan; children: ReactNode };

export function TripProvider({ plan, children }: TripProviderProps) {
  const { save } = useSave();
  const [places, showMove] = useOptimistic<Place[], PlaceMove>(
    plan.places,
    applyMove,
  );
  const [chosenDay, selectDay] = useState<number>();
  const [placeForm, setPlaceForm] = useState<OpenPlaceForm>();

  const isDayGone = chosenDay !== undefined && chosenDay > plan.days.length;
  const selectedDay = isDayGone ? undefined : chosenDay;

  function handleMove(move: PlaceMove) {
    save(() => {
      showMove(move);
      return movePlace(plan.id, move);
    });
  }

  return (
    <TripPlanContext value={{ ...plan, places, movePlace: handleMove }}>
      <TripViewContext
        value={{ selectedDay, selectDay, placeForm, setPlaceForm }}
      >
        {children}
      </TripViewContext>
    </TripPlanContext>
  );
}
