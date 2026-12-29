import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { copyTrip } from "@/features/public-trips/copy-actions";
import { CopyForm } from "@/features/public-trips/copy-form";
import { ToastContext } from "@/hooks/use-toast";

const openPage = jest.fn();

jest.mock("next/navigation", () => ({ useRouter: () => ({ push: openPage }) }));
jest.mock("@/features/public-trips/copy-actions", () => ({
  copyTrip: jest.fn(),
}));

const form = (
  <ToastContext value={jest.fn()}>
    <CopyForm tripId="trip-1" />
  </ToastContext>
);

function getDateField() {
  return screen.getByLabelText<HTMLInputElement>("When do you want to go?");
}

beforeEach(() => {
  jest.mocked(copyTrip).mockReset().mockResolvedValue(undefined);
});

test("copies the trip with the chosen date and opens My trips", async () => {
  render(form);

  fireEvent.change(getDateField(), { target: { value: "2027-05-10" } });
  await userEvent.click(screen.getByRole("button", { name: "Copy this trip" }));

  expect(copyTrip).toHaveBeenCalledWith("trip-1", "2027-05-10");
  await waitFor(() => expect(openPage).toHaveBeenCalledWith("/trips"));
});

test("keeps a date that was chosen before the page was ready", async () => {
  const firstRender = render(form);
  const pageFromServer = firstRender.container.innerHTML;
  firstRender.unmount();

  const container = document.createElement("div");
  container.innerHTML = pageFromServer;
  document.body.append(container);
  getDateField().value = "2027-05-10";

  render(form, { container, hydrate: true });
  await userEvent.click(screen.getByRole("button", { name: "Copy this trip" }));

  expect(copyTrip).toHaveBeenCalledWith("trip-1", "2027-05-10");
});
