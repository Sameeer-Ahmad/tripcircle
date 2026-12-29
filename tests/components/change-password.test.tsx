import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { weakPassword } from "@/features/auth/password-strength";
import { changePassword } from "@/features/auth/sign-in";
import { ChangePasswordButton } from "@/features/profile/change-password-button";
import { renderInApp } from "./render-in-app";

jest.mock("@/features/auth/sign-in", () => ({ changePassword: jest.fn() }));

const passwords = {
  currentPassword: "goa trip 2027",
  password: "kerala trip 2028",
};

async function fillIn({ currentPassword, password }: typeof passwords) {
  await userEvent.click(
    screen.getByRole("button", { name: "Change password" }),
  );
  await userEvent.type(
    screen.getByLabelText("Current password"),
    currentPassword,
  );
  await userEvent.type(screen.getByLabelText("New password"), password);
  await userEvent.click(screen.getByRole("button", { name: "Save" }));
}

beforeEach(jest.clearAllMocks);

test("changes the password and closes", async () => {
  jest.mocked(changePassword).mockResolvedValue(undefined);
  const { showToast } = renderInApp(<ChangePasswordButton />);
  await fillIn(passwords);

  expect(changePassword).toHaveBeenCalledWith(passwords);
  expect(showToast).toHaveBeenCalledWith({
    message: "Your password is changed.",
  });
  expect(screen.queryByLabelText("Current password")).toBeNull();
});

test("stays open and shows why it failed", async () => {
  const problem = "Your current password is wrong.";
  jest.mocked(changePassword).mockResolvedValue(problem);
  const { showToast } = renderInApp(<ChangePasswordButton />);
  await fillIn(passwords);

  expect(screen.getByRole("alert")).toHaveTextContent(problem);
  expect(screen.getByLabelText("Current password")).toBeInTheDocument();
  expect(showToast).not.toHaveBeenCalled();
});

test("doesn't send a weak new password", async () => {
  renderInApp(<ChangePasswordButton />);
  await fillIn({ ...passwords, password: "12345678" });

  expect(screen.getByText(weakPassword)).toBeInTheDocument();
  expect(changePassword).not.toHaveBeenCalled();
});

test("goes to the first field that is wrong", async () => {
  renderInApp(<ChangePasswordButton />);
  await userEvent.click(
    screen.getByRole("button", { name: "Change password" }),
  );
  await userEvent.click(screen.getByRole("button", { name: "Save" }));

  expect(screen.getByLabelText("Current password")).toHaveFocus();
});
