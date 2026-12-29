import { act, render, renderHook, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { getRedirectError } from "next/dist/client/components/redirect";
import { Component, type ReactNode } from "react";
import { useSave } from "@/hooks/use-save";
import { ToastContext } from "@/hooks/use-toast";

const showToast = jest.fn();
const problem = "That wasn't saved.";

function App({ children }: { children: ReactNode }) {
  return <ToastContext value={showToast}>{children}</ToastContext>;
}

function startSaving() {
  const onProblem = jest.fn();
  const { result, unmount } = renderHook(useSave, { wrapper: App });
  const { promise, resolve } = Promise.withResolvers<string>();
  act(() => result.current.save(() => promise, { onProblem }));

  const fail = () => act(async () => resolve(problem));
  return { onProblem, unmount, fail };
}

beforeEach(jest.clearAllMocks);

test("the open form shows its own problem", async () => {
  const { onProblem, fail } = startSaving();
  await fail();

  expect(onProblem).toHaveBeenCalledWith(problem);
  expect(showToast).not.toHaveBeenCalled();
});

test("a message shows the problem when the form is already closed", async () => {
  const { onProblem, unmount, fail } = startSaving();
  unmount();
  await fail();

  expect(showToast).toHaveBeenCalledWith({ message: problem, isError: true });
  expect(onProblem).not.toHaveBeenCalled();
});

class LoginRedirect extends Component<{ children: ReactNode }> {
  state = { error: undefined };
  static getDerivedStateFromError = (error: unknown) => ({ error });
  render = () => (this.state.error ? "Login page" : this.props.children);
}

function SaveButton() {
  const { save } = useSave();
  const toLogin = getRedirectError("/login", "push");
  return <button onClick={() => save(() => Promise.reject(toLogin))} />;
}

test("no problem is shown when the login has ended", async () => {
  jest.spyOn(console, "error").mockImplementation();
  render(
    <App>
      <LoginRedirect>
        <SaveButton />
      </LoginRedirect>
    </App>,
  );
  await userEvent.click(screen.getByRole("button"));

  expect(screen.getByText("Login page")).toBeVisible();
  expect(showToast).not.toHaveBeenCalled();
});
