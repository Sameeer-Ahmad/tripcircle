import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { saveMyName } from "@/features/friends/friend-actions";
import { ProfileForm } from "@/features/profile/profile-form";
import { renderInApp } from "./render-in-app";

jest.mock("@/features/friends/friend-actions", () => ({
  saveMyName: jest.fn(),
}));

test("saves a new name", async () => {
  jest.mocked(saveMyName).mockResolvedValue(undefined);
  const { showToast } = renderInApp(<ProfileForm savedName="Asha" />);
  const nameField = screen.getByLabelText("Your name");

  await userEvent.clear(nameField);
  await userEvent.type(nameField, "Asha Rao");
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(saveMyName).toHaveBeenCalledWith("Asha Rao");
  expect(showToast).toHaveBeenCalledWith({ message: "Your name is saved." });
});

test("shows the problem under the field", async () => {
  jest.mocked(saveMyName).mockResolvedValue("Type your name.");
  renderInApp(<ProfileForm savedName="" />);

  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(await screen.findByText("Type your name.")).toBeInTheDocument();
  expect(screen.getByLabelText("Your name")).toBeInvalid();
});
