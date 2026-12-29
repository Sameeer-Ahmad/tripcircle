import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { updateBooking } from "@/features/bookings/booking-actions";
import { BookingForm } from "@/features/bookings/booking-form";
import { renderInTrip } from "./render-in-trip";

jest.mock("@/features/bookings/booking-actions", () => ({
  updateBooking: jest.fn(),
}));
jest.mock("@/features/bookings/upload-paper", () => ({}));

const booking = {
  id: "booking-1",
  title: "Train to Goa",
  kind: "travel",
  dayNumber: 0,
  note: "",
  link: "",
  paper: "ticket.pdf",
  addedBy: { name: "Asha" },
};

async function save() {
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
  await waitFor(() => expect(updateBooking).toHaveBeenCalled());
  return jest.mocked(updateBooking).mock.calls[0][2];
}

beforeEach(() => {
  jest.mocked(updateBooking).mockReset().mockResolvedValue(undefined);
  renderInTrip(<BookingForm booking={booking} onClose={jest.fn()} />);
});

test("a new note says nothing about the paper", async () => {
  expect(screen.getByText("Your paper is saved")).toBeVisible();
  await userEvent.type(screen.getByLabelText("Note"), "Coach B2");

  expect(await save()).toMatchObject({ note: "Coach B2", paper: undefined });
});

test("a removed paper is sent as removed", async () => {
  const remove = { name: "Remove the saved paper" };
  await userEvent.click(screen.getByRole("button", remove));
  expect(screen.queryByText("Your paper is saved")).toBeNull();

  expect(await save()).toMatchObject({ paper: null });
});
