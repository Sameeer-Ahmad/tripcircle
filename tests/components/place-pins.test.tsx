import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import type { Map } from "maplibre-gl";
import type { ReactNode } from "react";
import { PlacePins } from "@/features/map/place-pins";
import type { Place } from "@/features/plan/plan-queries";
import { useTripView } from "@/hooks/use-trip-view";
import { renderInTrip } from "./render-in-trip";

jest.mock("@/features/places/place-actions", () => ({ movePin: jest.fn() }));
jest.mock("@/hooks/use-trip-view", () => ({ useTripView: jest.fn() }));
jest.mock("@/features/map/map-camera", () => ({
  showPlaces: (map: Map) => map.fitBounds([0, 0, 0, 0]),
}));
jest.mock("@/features/map/map-marker", () => ({
  MapMarker: ({ children }: { children: ReactNode }) => children,
}));

const selectPlace = jest.fn();
const fitBounds = jest.fn();
const map = {
  on: jest.fn(),
  off: jest.fn(),
  project: () => ({ x: 50, y: 50 }),
  getContainer: () => ({ clientWidth: 400 }),
  fitBounds,
} as unknown as Map;

function makePlace(name: string, dayNumber: number, latitude: number): Place {
  return {
    id: `${name} ${dayNumber}`,
    name,
    dayNumber,
    latitude,
    longitude: 73.75,
    address: "Goa, India",
    kind: "hotel",
    position: 0,
    time: "",
    note: "",
    photo: null,
  };
}

const hotel = makePlace("Hotel", 1, 15.5);
const hotelAgain = makePlace("Hotel", 3, 15.5);
const cafe = makePlace("Cafe", 1, 15.501);

function showPins(places: Place[], selectedPlace?: { id: string }) {
  jest
    .mocked(useTripView)
    .mockReturnValue({ selectedPlace, selectPlace } as never);
  renderInTrip(<PlacePins map={map} places={places} />);
}

test("the chosen place has its own pin, next to the group", () => {
  showPins([hotel, hotelAgain, cafe], { id: cafe.id });
  expect(screen.getByRole("button", { name: "Day 1, Cafe" })).toBeVisible();
  expect(screen.getByRole("button", { name: "2 places" })).toBeVisible();
});

test("a group of different spots opens by zooming in", async () => {
  showPins([hotel, cafe]);
  await userEvent.click(screen.getByRole("button", { name: "2 places" }));
  expect(fitBounds).toHaveBeenCalled();
  expect(screen.queryByRole("dialog")).toBeNull();
});

test("a group at one spot opens a list to choose from", async () => {
  showPins([hotel, hotelAgain]);
  await userEvent.click(screen.getByRole("button", { name: "2 places" }));
  await userEvent.click(screen.getByRole("button", { name: /^Day 3/ }));
  expect(selectPlace).toHaveBeenCalledWith(hotelAgain);
  expect(screen.queryByRole("dialog")).toBeNull();
});
