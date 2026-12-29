import { screen } from "@testing-library/react";
import type { Map } from "maplibre-gl";
import type { ReactNode } from "react";
import { PlacePin } from "@/features/map/place-pin";
import { renderInTrip } from "./render-in-trip";

jest.mock("@/features/places/place-actions", () => ({ movePin: jest.fn() }));
jest.mock("@/hooks/use-trip-view", () => ({ useTripView: () => ({}) }));
jest.mock("@/features/map/map-marker", () => ({
  MapMarker: ({ children }: { children: ReactNode }) => children,
}));

const place = {
  id: "place-1",
  name: "Baga Beach",
  address: "Goa, India",
  kind: "beach",
  dayNumber: 2,
  position: 0,
  latitude: 15.55,
  longitude: 73.75,
  time: "",
  note: "",
  photo: null,
};

test("a pin is called what people see on it: the day, then the place", () => {
  renderInTrip(<PlacePin map={{} as Map} place={place} labelSide="right" />);

  const pin = screen.getByRole("button", { name: "Day 2, Baga Beach" });
  expect(pin).toHaveTextContent("2 Baga Beach");
});
