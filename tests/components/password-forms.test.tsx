import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NewPasswordForm } from "@/features/auth/new-password-form";
import { PasswordLinkForm } from "@/features/auth/password-link-form";
import {
  openPasswordLink,
  saveNewPassword,
  sendPasswordLink,
} from "@/features/auth/sign-in";
import { openFreshPage } from "@/lib/open-fresh-page";
import { renderInApp } from "./render-in-app";

jest.mock("@/features/auth/sign-in", () => ({
  openPasswordLink: jest.fn(async () => undefined),
  saveNewPassword: jest.fn(async () => undefined),
  sendPasswordLink: jest.fn(async () => undefined),
}));
jest.mock("@/lib/open-fresh-page", () => ({ openFreshPage: jest.fn() }));

const password = "goa trip 2027";
const failed = "That didn't work. Please try again.";

async function saveWith(text: string) {
  await userEvent.type(screen.getByLabelText("New password"), text);
  await userEvent.click(screen.getByRole("button", { name: /Save/ }));
}

beforeEach(jest.clearAllMocks);

test("saves the new password and opens My trips", async () => {
  renderInApp(<NewPasswordForm linkToken="abc" />);
  await saveWith(password);

  expect(openPasswordLink).toHaveBeenCalledWith("abc");
  expect(saveNewPassword).toHaveBeenCalledWith(password);
  expect(openFreshPage).toHaveBeenCalledWith("/trips");
});

test("says when the link is too old", async () => {
  const problem = "This link doesn't work any more. Ask for a new one.";
  jest.mocked(openPasswordLink).mockResolvedValueOnce(problem);
  renderInApp(<NewPasswordForm linkToken="abc" />);
  await saveWith(password);

  expect(screen.getByRole("alert")).toHaveTextContent(problem);
  expect(screen.getByRole("alert")).toHaveFocus();
  expect(saveNewPassword).not.toHaveBeenCalled();
});

test("uses the link only once when saving failed the first time", async () => {
  jest.mocked(saveNewPassword).mockResolvedValueOnce(failed);
  renderInApp(<NewPasswordForm linkToken="abc" />);
  await saveWith(password);
  expect(screen.getByRole("alert")).toHaveTextContent(failed);

  await userEvent.click(await screen.findByRole("button", { name: /Save/ }));
  expect(openPasswordLink).toHaveBeenCalledTimes(1);
  expect(openFreshPage).toHaveBeenCalledWith("/trips");
});

test("tells everyone to check their email, and screen readers hear it", async () => {
  renderInApp(<PasswordLinkForm />);
  await userEvent.type(screen.getByLabelText("Email"), "asha@example.com");
  await userEvent.click(screen.getByRole("button", { name: /Send/ }));

  expect(sendPasswordLink).toHaveBeenCalledWith("asha@example.com");
  expect(screen.getByRole("status")).toHaveTextContent("Check your email");
  expect(screen.getByRole("status")).toHaveFocus();
});

test("never puts a password into the address of the page", () => {
  const { container } = renderInApp(<NewPasswordForm linkToken="abc" />);
  expect(container.querySelector("form")).toHaveAttribute("method", "post");
});
