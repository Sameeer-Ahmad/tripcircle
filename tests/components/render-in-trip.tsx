import type { ContextType, ReactNode } from "react";
import { TripPlanContext } from "@/hooks/use-trip-plan";
import type { Friend } from "@/features/friends/friend-list";
import { renderInApp } from "./render-in-app";

export const asha: Friend = {
  id: "asha",
  name: "Asha",
  color: "#c9341a",
  isMe: true,
  role: "OWNER",
};

export const rahul: Friend = {
  id: "rahul",
  name: "Rahul",
  color: "#4a3fb5",
  isMe: false,
  role: "HELPER",
};

export const plan = {
  id: "trip-1",
  name: "Goa with friends",
  cover: "/photos/covers/lake.jpg",
  dates: "No dates yet",
  startDate: "",
  daysToGo: undefined,
  hasEndDate: false,
  isPublic: false,
  days: [],
  places: [],
  myId: asha.id,
  isOwner: true,
  canEdit: true,
  friends: [asha, rahul],
  invites: [],
  photos: [],
  dayRoutes: [],
  weather: undefined,
  onlineIds: [],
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
