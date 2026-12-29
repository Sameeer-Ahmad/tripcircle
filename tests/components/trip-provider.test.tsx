import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { TripProvider } from "@/features/plan/trip-provider";
import { ToastContext } from "@/hooks/use-toast";
import { useTripView } from "@/hooks/use-trip-view";
import { listTripDays } from "@/lib/trip-days";
import { plan } from "./render-in-trip";

jest.mock("@/features/places/place-actions", () => ({}));
jest.mock("@/hooks/use-live-trip", () => ({ useLiveTrip: () => [] }));

const noRoutes = Promise.resolve([]);

function DayPicker() {
  const { selectedDay, selectDay } = useTripView();
  return (
    <button onClick={() => selectDay(3)}>
      {selectedDay ? `Day ${selectedDay}` : "All days"}
    </button>
  );
}

function SpotButtons() {
  const { dayForNewPin, setDayForNewPin, photoForSpot, setPhotoForSpot } =
    useTripView();
  return (
    <>
      <button onClick={() => setDayForNewPin(1)}>New place</button>
      <button onClick={() => setPhotoForSpot("photo-1")}>Photo</button>
      <p>{`Day ${dayForNewPin}, photo ${photoForSpot}`}</p>
    </>
  );
}

function makeTrip(dayCount: number, content = <DayPicker />) {
  const days = listTripDays({ startDate: null, dayCount, days: [] });
  return (
    <ToastContext value={jest.fn()}>
      <TripProvider plan={{ ...plan, days }} dayRoutes={noRoutes}>
        {content}
      </TripProvider>
    </ToastContext>
  );
}

test("a removed day doesn't come back as the chosen day", async () => {
  const { rerender } = render(makeTrip(3));
  await userEvent.click(screen.getByRole("button"));
  expect(screen.getByText("Day 3")).toBeVisible();

  rerender(makeTrip(2));
  expect(screen.getByText("All days")).toBeVisible();
  rerender(makeTrip(3));
  expect(screen.getByText("All days")).toBeVisible();
});

test("a tap on the map is for a new place or for a photo, never for both", async () => {
  render(makeTrip(3, <SpotButtons />));

  await userEvent.click(screen.getByText("Photo"));
  await userEvent.click(screen.getByText("New place"));
  expect(screen.getByText("Day 1, photo undefined")).toBeVisible();

  await userEvent.click(screen.getByText("Photo"));
  expect(screen.getByText("Day undefined, photo photo-1")).toBeVisible();
});
