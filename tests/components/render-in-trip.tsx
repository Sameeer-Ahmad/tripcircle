import type { ContextType, ReactNode } from "react";
import { TripPlanContext } from "@/hooks/use-trip-plan";
import { renderInApp } from "./render-in-app";

export const plan = {
  id: "trip-1",
  name: "Goa with friends",
  cover: "/photos/covers/lake.jpg",
  dates: "No dates yet",
  daysToGo: undefined,
  hasEndDate: false,
  days: [],
  places: [],
  canEdit: true,
  dayRoutes: [],
  movePlace: jest.fn(),
};

export function renderInTrip(
  content: ReactNode,
  changes: Partial<ContextType<typeof TripPlanContext>> = {},
) {
  return renderInApp(
    <TripPlanContext value={{ ...plan, ...changes }}>
      {content}
    </TripPlanContext>,
  );
}
