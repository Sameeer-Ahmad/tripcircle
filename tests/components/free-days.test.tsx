import { act, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { saveFreeDays } from "@/features/free-days/free-day-actions";
import { FreeDays } from "@/features/free-days/free-days";
import { updateTrip } from "@/features/trips/trip-actions";
import { asha, rahul, renderInTrip } from "./render-in-trip";

jest.mock("@/features/free-days/free-day-actions", () => ({
  saveFreeDays: jest.fn(),
}));
jest.mock("@/features/trips/trip-actions", () => ({ updateTrip: jest.fn() }));
jest.mock("@/features/plan/day-actions", () => ({}));

const today = "2027-01-10";
const days = [1, 2].map((dayNumber) => ({ dayNumber, title: "", date: "" }));
const savedDays = ["2027-01-16", "2027-01-17"].map((day) => ({
  userId: rahul.id,
  day,
}));

function getDay(name: string) {
  return screen.getByRole("button", { name: new RegExp(`^${name}`) });
}

beforeEach(() => {
  jest.mocked(saveFreeDays).mockReset().mockResolvedValue(undefined);
  jest.mocked(updateTrip).mockReset().mockResolvedValue(undefined);
});

test("counts who is free and who still has to answer", () => {
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, { days });

  expect(screen.getByText(/Still waiting for you\./)).toBeVisible();
  expect(getDay("Sat 16 Jan")).toHaveAccessibleName("Sat 16 Jan 1 free");
  expect(screen.getByText("1 of 2 are free. Missing: Asha")).toBeVisible();
  expect(getDay("Sat 9 Jan")).toBeDisabled();
});

test("marks my days and saves them together", async () => {
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, { days });

  await userEvent.click(getDay("Sat 16 Jan"));
  await userEvent.click(getDay("Sun 17 Jan"));
  await userEvent.click(getDay("Mon 18 Jan"));
  await userEvent.click(getDay("Mon 18 Jan"));
  expect(getDay("Sat 16 Jan")).toHaveAttribute("aria-pressed", "true");
  expect(getDay("Mon 18 Jan")).toHaveAttribute("aria-pressed", "false");
  expect(screen.getByText("Everyone is free")).toBeVisible();
  expect(saveFreeDays).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole("button", { name: "Save my days" }));
  expect(saveFreeDays).toHaveBeenCalledWith("trip-1", [
    "2027-01-16",
    "2027-01-17",
  ]);
});

test("a day I tap while saving isn't lost", async () => {
  let finishSaving = () => {};
  jest.mocked(saveFreeDays).mockReturnValue(
    new Promise((resolve) => {
      finishSaving = () => resolve(undefined);
    }),
  );
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, { days });

  await userEvent.click(getDay("Sat 16 Jan"));
  await userEvent.click(screen.getByRole("button", { name: "Save my days" }));
  await userEvent.click(getDay("Sun 17 Jan"));
  await act(async () => finishSaving());

  expect(getDay("Sun 17 Jan")).toHaveAttribute("aria-pressed", "true");
  expect(screen.getByRole("button", { name: "Save my days" })).toBeEnabled();
});

test("the owner chooses the dates of the trip", async () => {
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, { days });

  await userEvent.click(
    screen.getByRole("button", { name: "Choose Sat 16 Jan to Sun 17 Jan" }),
  );

  expect(updateTrip).toHaveBeenCalledWith("trip-1", {
    name: "Goa with friends",
    startDate: "2027-01-16",
    endDate: "2027-01-17",
  });
});

test("a helper marks days, but doesn't choose the dates", () => {
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, {
    days,
    isOwner: false,
  });

  expect(getDay("Sat 16 Jan")).toBeEnabled();
  expect(screen.queryByRole("button", { name: /^Choose/ })).toBeNull();
});

test("a friend who only looks can't mark days", () => {
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, {
    days,
    isOwner: false,
    canEdit: false,
    friends: [{ ...asha, role: "VIEWER" }, rahul],
  });

  expect(getDay("Sat 16 Jan")).toBeDisabled();
  expect(screen.getByText("Everyone is free")).toBeVisible();
});

test("a trip with dates shows them until you look for others", async () => {
  renderInTrip(<FreeDays savedDays={savedDays} today={today} />, {
    days,
    startDate: "2027-01-16",
    dates: "16 to 17 January 2027",
  });
  expect(screen.getByText("Your dates: 16 to 17 January 2027")).toBeVisible();

  await userEvent.click(
    screen.getByRole("button", { name: "Look for other dates" }),
  );
  expect(getDay("Sat 16 Jan")).toBeEnabled();

  await userEvent.click(
    screen.getByRole("button", { name: "Choose Sat 16 Jan to Sun 17 Jan" }),
  );
  expect(screen.queryByText("Best dates for 2 days")).toBeNull();
});
