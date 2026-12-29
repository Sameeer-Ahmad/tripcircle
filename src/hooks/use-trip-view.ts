import { createContext, useContext } from "react";
import type { Place } from "@/features/plan/plan-queries";

export type PlaceDraft = {
  dayNumber: number;
  latitude?: number;
  longitude?: number;
};

export type OpenPlaceForm = { place: Place } | { draft: PlaceDraft };

type TripView = {
  screen: "list" | "map";
  setScreen: (screen: "list" | "map") => void;
  selectedDay: number | undefined;
  selectDay: (dayNumber: number | undefined) => void;
  selectedPlace: { id: string } | undefined;
  selectPlace: (place: { id: string }) => void;
  placeForm: OpenPlaceForm | undefined;
  setPlaceForm: (form: OpenPlaceForm | undefined) => void;
  dayForNewPin: number | undefined;
  setDayForNewPin: (dayNumber: number | undefined) => void;
  openPhotoId: string | undefined;
  openPhoto: (photoId: string | undefined) => void;
  photoForSpot: string | undefined;
  setPhotoForSpot: (photoId: string | undefined) => void;
};

export const TripViewContext = createContext<TripView | null>(null);

export function useTripView() {
  const view = useContext(TripViewContext);
  if (!view) throw new Error("useTripView must be used inside a trip");
  return view;
}
