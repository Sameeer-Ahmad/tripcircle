import { fireEvent, render, screen } from "@testing-library/react";
import type { Map } from "maplibre-gl";
import { showPlaces } from "@/features/map/map-camera";
import { SpotPicker } from "@/features/map/spot-picker";
import TripMap from "@/features/map/trip-map";
import { renderInTrip } from "./render-in-trip";

jest.mock("@/features/places/place-actions", () => ({}));
jest.mock("@/features/album/photo-actions", () => ({}));
jest.mock("next/navigation", () => ({ useSelectedLayoutSegment: () => null }));
jest.mock("maplibre-gl", () => ({
  LngLatBounds: jest.fn(() => ({ extend: jest.fn() })),
  Map: jest.fn(() => {
    throw new Error("Failed to initialize WebGL");
  }),
}));

const goa = { latitude: 15.5, longitude: 73.75 };

test("a browser that can't draw the map only loses the map", () => {
  renderInTrip(<TripMap />);
  expect(screen.getByText("The map didn't load")).toBeVisible();
});

test("a spot can be picked with the keyboard, also across the date line", () => {
  const canvas = document.createElement("canvas");
  const onPick = jest.fn();
  const map = {
    getCanvas: () => canvas,
    getCenter: () => ({ wrap: () => ({ lat: -17, lng: -179 }) }),
    once: jest.fn(),
    off: jest.fn(),
  } as unknown as Map;
  render(
    <SpotPicker
      map={map}
      text="Tap the map"
      onPick={onPick}
      onCancel={jest.fn()}
    />,
  );

  fireEvent.keyDown(canvas, { key: "ArrowUp" });
  expect(onPick).not.toHaveBeenCalled();
  fireEvent.keyDown(canvas, { key: "Enter" });
  expect(onPick).toHaveBeenCalledWith({ latitude: -17, longitude: -179 });
});

test.each([180, 700])("places fit on a map that is %i high", (clientHeight) => {
  globalThis.matchMedia = jest.fn().mockReturnValue({ matches: false });
  const fitBounds = jest.fn();
  const getContainer = () => ({ clientHeight });
  showPlaces({ fitBounds, getContainer } as unknown as Map, [goa]);

  const { top, bottom } = fitBounds.mock.calls[0][1].padding;
  expect(top + bottom).toBeLessThan(clientHeight / 2);
});
