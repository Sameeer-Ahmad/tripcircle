import { screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { AccountForm } from "@/features/auth/account-form";
import { weakPassword } from "@/features/auth/password-strength";
import { createAccount, logIn } from "@/features/auth/sign-in";
import { openFreshPage } from "@/lib/open-fresh-page";
import { renderInApp } from "./render-in-app";

jest.mock("@/features/auth/sign-in", () => ({
  createAccount: jest.fn(),
  logIn: jest.fn(),
}));
jest.mock("@/lib/open-fresh-page", () => ({ openFreshPage: jest.fn() }));

const details = { email: "asha@example.com", password: "goa trip 2027" };

async function fillIn({ email, password }: typeof details) {
  await userEvent.type(screen.getByLabelText("Email"), email);
  await userEvent.type(screen.getByLabelText("Password"), password);
  await userEvent.click(screen.getByRole("button", { name: /account|Log in/ }));
}

beforeEach(jest.clearAllMocks);

test("logs in and opens the next page", async () => {
  jest.mocked(logIn).mockResolvedValue(undefined);
  renderInApp(<AccountForm nextPath="/join/abc" />);
  await fillIn(details);

  expect(logIn).toHaveBeenCalledWith(details);
  expect(openFreshPage).toHaveBeenCalledWith("/join/abc");
});

test("shows why the login failed and stays on the page", async () => {
  const problem = "The email or the password is wrong.";
  jest.mocked(logIn).mockResolvedValue(problem);
  renderInApp(<AccountForm nextPath="/trips" />);
  await fillIn(details);

  expect(screen.getByRole("alert")).toHaveTextContent(problem);
  expect(openFreshPage).not.toHaveBeenCalled();
});

test("creates an account with a name", async () => {
  jest.mocked(createAccount).mockResolvedValue(undefined);
  renderInApp(<AccountForm isNew nextPath="/trips" />);
  await userEvent.type(screen.getByLabelText("Your name"), "Asha");
  await fillIn(details);

  expect(createAccount).toHaveBeenCalledWith({ ...details, name: "Asha" });
  expect(openFreshPage).toHaveBeenCalledWith("/trips");
});

test("doesn't create an account without a name or a good password", async () => {
  renderInApp(<AccountForm isNew nextPath="/trips" />);
  await fillIn({ ...details, password: "short" });

  expect(screen.getByText("Type your name first.")).toBeVisible();
  expect(screen.getByText(weakPassword)).toBeVisible();
  expect(screen.getByLabelText("Your name")).toHaveFocus();
  expect(createAccount).not.toHaveBeenCalled();
});

test("never puts a password into the address of the page", () => {
  const { container } = renderInApp(<AccountForm nextPath="/trips" />);
  expect(container.querySelector("form")).toHaveAttribute("method", "post");
});

test("shows how strong a new password is", async () => {
  renderInApp(<AccountForm isNew nextPath="/trips" />);
  await fillIn({ ...details, password: "12345678" });
  expect(screen.getByText("Weak")).toBeVisible();
  expect(screen.getByText(weakPassword)).toBeVisible();

  await userEvent.clear(screen.getByLabelText("Password"));
  await userEvent.type(screen.getByLabelText("Password"), details.password);
  expect(screen.getByText("Strong")).toBeVisible();
  expect(screen.queryByText(weakPassword)).toBeNull();
});

test("can show the password", async () => {
  renderInApp(<AccountForm nextPath="/trips" />);
  await userEvent.click(screen.getByRole("button", { name: "Show password" }));
  expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
});
