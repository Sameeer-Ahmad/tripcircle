"use client";

import { useOptimistic, useState, type ReactNode } from "react";
import { movePlace } from "@/features/places/place-actions";
import type { DayRoute, Place, TripPlan } from "@/features/plan/plan-queries";
import { useDayRoutes } from "@/hooks/use-day-routes";
import { useSave } from "@/hooks/use-save";
import { TripPlanContext } from "@/hooks/use-trip-plan";
import { TripViewContext, type OpenPlaceForm } from "@/hooks/use-trip-view";
import { applyMove, type PlaceMove } from "@/lib/place-order";

type TripProviderProps = {
  plan: TripPlan;
  dayRoutes: Promise<DayRoute[]>;
  children: ReactNode;
};

export function TripProvider({
  plan,
  dayRoutes: newRoutes,
  children,
}: TripProviderProps) {
  const { save } = useSave();
  const dayRoutes = useDayRoutes(newRoutes);
  const [places, showMove] = useOptimistic<Place[], PlaceMove>(
    plan.places,
    applyMove,
  );
  const [screen, setScreen] = useState<"list" | "map">("list");
  const [chosenDay, selectDay] = useState<number>();
  const [selectedPlaceId, selectPlace] = useState<string>();
  const [placeForm, setPlaceForm] = useState<OpenPlaceForm>();
  const [dayForNewPin, setDayForNewPin] = useState<number>();

  const isDayGone = chosenDay !== undefined && chosenDay > plan.days.length;
  const selectedDay = isDayGone ? undefined : chosenDay;

  function handleMove(move: PlaceMove) {
    save(() => {
      showMove(move);
      return movePlace(plan.id, move);
    });
  }

  return (
    <TripPlanContext
      value={{ ...plan, places, dayRoutes, movePlace: handleMove }}
    >
      <TripViewContext
        value={{
          screen,
          setScreen,
          selectedDay,
          selectDay,
          selectedPlaceId,
          selectPlace,
          placeForm,
          setPlaceForm,
          dayForNewPin,
          setDayForNewPin,
        }}
      >
        {children}
      </TripViewContext>
    </TripPlanContext>
  );
}
