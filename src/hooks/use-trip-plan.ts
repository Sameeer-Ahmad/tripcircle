import { createContext, useContext } from "react";
import type {
  DayRoute,
  DayWeather,
  TripPlan,
} from "@/features/plan/plan-queries";
import type { PlaceMove } from "@/lib/place-order";

type TripPlanValue = TripPlan & {
  dayRoutes: DayRoute[] | undefined;
  weather: DayWeather[] | undefined;
  onlineIds: string[];
  movePlace: (move: PlaceMove) => void;
};

export const TripPlanContext = createContext<TripPlanValue | null>(null);

export function useTripPlan() {
  const plan = useContext(TripPlanContext);
  if (!plan) throw new Error("useTripPlan must be used inside a trip");
  return plan;
}
