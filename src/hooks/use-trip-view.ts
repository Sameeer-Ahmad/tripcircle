import { createContext, useContext } from "react";
import type { Place } from "@/features/plan/plan-queries";

export type OpenPlaceForm = { place: Place } | { dayNumber: number };

type TripView = {
  selectedDay: number | undefined;
  selectDay: (dayNumber: number | undefined) => void;
  placeForm: OpenPlaceForm | undefined;
  setPlaceForm: (form: OpenPlaceForm | undefined) => void;
};

export const TripViewContext = createContext<TripView | null>(null);

export function useTripView() {
  const view = useContext(TripViewContext);
  if (!view) throw new Error("useTripView must be used inside a trip");
  return view;
}
