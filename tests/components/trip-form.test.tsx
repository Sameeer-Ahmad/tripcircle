import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createTrip, updateTrip } from "@/features/trips/trip-actions";
import { TripForm } from "@/features/trips/trip-form";
import { renderInApp } from "./render-in-app";

jest.mock("@/features/trips/trip-actions", () => ({
  createTrip: jest.fn(async () => undefined),
  updateTrip: jest.fn(async () => undefined),
}));

const goa = {
  id: "trip-1",
  name: "Goa",
  startDate: "2027-01-23",
  endDate: "2027-01-26",
};

const press = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

beforeEach(jest.clearAllMocks);

test("makes a trip with only a name", async () => {
  const onClose = jest.fn();
  renderInApp(<TripForm onClose={onClose} />);
  await userEvent.type(screen.getByLabelText("Trip name"), "Goa");
  await press("Create trip");

  const details = { name: "Goa", startDate: "", endDate: "" };
  expect(createTrip).toHaveBeenCalledWith(details);
  expect(onClose).toHaveBeenCalled();
});

test("shows the problem and keeps the popup open", async () => {
  const problem = "Give your trip a name.";
  jest.mocked(createTrip).mockResolvedValueOnce(problem);
  const onClose = jest.fn();
  renderInApp(<TripForm onClose={onClose} />);
  await press("Create trip");

  expect(screen.getByRole("alert")).toHaveTextContent(problem);
  expect(onClose).not.toHaveBeenCalled();
});

test("starts with the old name and dates when you change a trip", async () => {
  renderInApp(<TripForm trip={goa} onClose={jest.fn()} />);
  expect(screen.getByLabelText("First day")).toHaveValue(goa.startDate);

  await userEvent.type(screen.getByLabelText("Trip name"), " with friends");
  await press("Save");

  const { id, startDate, endDate } = goa;
  const details = { name: "Goa with friends", startDate, endDate };
  expect(updateTrip).toHaveBeenCalledWith(id, details);
});
