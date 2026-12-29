import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NewItemForm } from "@/features/packing/new-item-form";
import { addPackingItem } from "@/features/packing/packing-actions";
import { PackingFields } from "@/features/packing/packing-fields";
import { asha, rahul, renderInTrip } from "./render-in-trip";

jest.mock("@/features/packing/packing-actions", () => ({
  addPackingItem: jest.fn(),
}));

const getText = () => screen.getByLabelText("What to pack");
const getBringer = () => screen.getByLabelText("Who brings it?");

test("the next thing can be typed while the last one is saved", async () => {
  let finishSaving = () => {};
  jest.mocked(addPackingItem).mockReturnValue(
    new Promise((resolve) => {
      finishSaving = () => resolve(undefined);
    }),
  );
  renderInTrip(<NewItemForm />);

  await userEvent.type(getText(), "Torch{Enter}Socks");
  finishSaving();

  await waitFor(() => expect(screen.getByRole("button")).toBeEnabled());
  expect(addPackingItem).toHaveBeenCalledWith("trip-1", {
    text: "Torch",
    broughtById: null,
  });
  expect(getText()).toHaveValue("Socks");
});

test("a thing that wasn't saved comes back into the box", async () => {
  jest.mocked(addPackingItem).mockResolvedValue("The list is full.");
  const { showToast } = renderInTrip(<NewItemForm />);

  await userEvent.type(getText(), "Torch{Enter}");

  await waitFor(() => expect(getText()).toHaveValue("Torch"));
  expect(showToast).toHaveBeenCalledWith({
    message: "The list is full.",
    isError: true,
  });
});

test("a chosen friend who left is shown as gone", () => {
  const torch = { text: "Torch", broughtById: rahul.id };
  const fields = <PackingFields item={torch} onChange={jest.fn()} />;

  const { unmount } = renderInTrip(fields);
  expect(getBringer()).toHaveDisplayValue("Rahul");
  unmount();

  renderInTrip(fields, { friends: [asha] });
  expect(getBringer()).toHaveDisplayValue("Not in the trip any more");
});
