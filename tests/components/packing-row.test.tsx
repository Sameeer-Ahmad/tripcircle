import { screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { tickPackingItem } from "@/features/packing/packing-actions";
import { PackingRow } from "@/features/packing/packing-row";
import { asha, rahul, renderInTrip } from "./render-in-trip";

jest.mock("@/features/packing/packing-actions", () => ({
  tickPackingItem: jest.fn(),
}));

const item = {
  id: "item-1",
  text: "Warm jacket",
  broughtById: null,
  tickedIds: [rahul.id],
  isReady: false,
};

const row = <PackingRow item={item} packers={[asha, rahul]} />;

test("saves the tick when I have packed it", async () => {
  jest.mocked(tickPackingItem).mockResolvedValue(undefined);
  renderInTrip(<ul>{row}</ul>);
  expect(screen.getByText("Everyone, 1 of 2 have it")).toBeInTheDocument();

  await userEvent.click(screen.getByRole("checkbox"));

  expect(tickPackingItem).toHaveBeenCalledWith("trip-1", "item-1", true);
});

test("takes the tick away again when saving fails", async () => {
  jest.mocked(tickPackingItem).mockRejectedValue(new Error("No internet"));
  const { showToast } = renderInTrip(<ul>{row}</ul>);

  await userEvent.click(screen.getByRole("checkbox"));

  expect(showToast).toHaveBeenCalledWith({
    message: "That wasn't saved. Check your internet and try again.",
    isError: true,
  });
  await waitFor(() => expect(screen.getByRole("checkbox")).not.toBeChecked());
});
