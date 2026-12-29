import type { ReactNode } from "react";
import { TripPlanContext } from "@/hooks/use-trip-plan";
import { renderInApp } from "./render-in-app";

const plan = {
  id: "trip-1",
  name: "Goa with friends",
  cover: "/photos/covers/lake.jpg",
  dates: "No dates yet",
  daysToGo: undefined,
  hasEndDate: false,
  days: [],
  places: [],
  canEdit: true,
  dayRoutes: Promise.resolve([]),
  movePlace: jest.fn(),
};

export function renderInTrip(content: ReactNode) {
  return renderInApp(<TripPlanContext value={plan}>{content}</TripPlanContext>);
}
