import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { BestOrderButton } from "@/features/plan/best-order-button";
import { orderDay, sortDay } from "@/features/plan/order-actions";
import { renderInTrip } from "./render-in-trip";

jest.mock("@/features/plan/order-actions", () => ({
  orderDay: jest.fn(),
  sortDay: jest.fn(),
}));

function makePlaces(...times: string[]) {
  return times.map((time, index) => ({
    id: `place-${index}`,
    name: `Place ${index}`,
    address: "",
    kind: "beach",
    latitude: 15,
    longitude: 73 + index,
    dayNumber: 1,
    position: index,
    time,
    note: "",
    photo: null,
  }));
}

function findButton() {
  return screen.queryByRole("button", { name: "Best order" });
}

beforeEach(() => {
  jest.mocked(sortDay).mockReset().mockResolvedValue(undefined);
  jest.mocked(orderDay).mockReset().mockResolvedValue(undefined);
});

test("only shows when at least two places can change their order", () => {
  const { unmount } = renderInTrip(
    <BestOrderButton dayNumber={1} places={makePlaces("", "")} />,
  );
  expect(findButton()).toBeNull();
  unmount();

  renderInTrip(
    <BestOrderButton dayNumber={1} places={makePlaces("", "", "09:00")} />,
  );
  expect(findButton()).toBeNull();
});

test("sorts the day and brings the old order back", async () => {
  const { showToast } = renderInTrip(
    <BestOrderButton dayNumber={1} places={makePlaces("", "", "")} />,
  );

  await userEvent.click(findButton()!);
  expect(sortDay).toHaveBeenCalledWith("trip-1", 1);
  const [{ message, action }] = showToast.mock.calls[0];
  expect(message).toMatch(/^Sorted Day 1 for the shortest drive/);

  await act(async () => action.onSelect());
  expect(orderDay).toHaveBeenCalledWith("trip-1", 1, [
    "place-0",
    "place-1",
    "place-2",
  ]);
});

test("says why nothing has changed", async () => {
  const message = "Day 1 already has the best order.";
  jest.mocked(sortDay).mockResolvedValue(message);
  const { showToast } = renderInTrip(
    <BestOrderButton dayNumber={1} places={makePlaces("", "", "")} />,
  );

  await userEvent.click(findButton()!);
  expect(showToast.mock.calls).toEqual([[{ message }]]);
});
