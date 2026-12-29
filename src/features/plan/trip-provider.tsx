"use client";

import { useOptimistic, useState, type ReactNode } from "react";
import { movePlace } from "@/features/places/place-actions";
import type { DayRoute, Place, TripPlan } from "@/features/plan/plan-queries";
import { useLiveTrip } from "@/hooks/use-live-trip";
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
  const onlineIds = useLiveTrip(plan.id, plan.myId);
  const [places, showMove] = useOptimistic<Place[], PlaceMove>(
    plan.places,
    applyMove,
  );
  const [screen, setScreen] = useState<"list" | "map">("list");
  const [selectedDay, selectDay] = useState<number>();
  const [selectedPlace, setSelectedPlace] = useState<{ id: string }>();
  const [placeForm, setPlaceForm] = useState<OpenPlaceForm>();
  const [dayForNewPin, setDayForNewPin] = useState<number>();
  const [openPhotoId, openPhoto] = useState<string>();
  const [photoForSpot, setPhotoForSpot] = useState<string>();

  if (selectedDay !== undefined && selectedDay > plan.days.length)
    selectDay(undefined);

  function handleMove(move: PlaceMove) {
    save(() => {
      showMove(move);
      return movePlace(plan.id, move);
    });
  }

  return (
    <TripPlanContext
      value={{ ...plan, places, dayRoutes, onlineIds, movePlace: handleMove }}
    >
      <TripViewContext
        value={{
          screen,
          setScreen,
          selectedDay,
          selectDay,
          selectedPlace,
          selectPlace: ({ id }) => setSelectedPlace({ id }),
          placeForm,
          setPlaceForm,
          dayForNewPin,
          setDayForNewPin,
          openPhotoId,
          openPhoto,
          photoForSpot,
          setPhotoForSpot,
        }}
      >
        {children}
      </TripViewContext>
    </TripPlanContext>
  );
}
