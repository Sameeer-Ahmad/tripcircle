import { act, renderHook } from "@testing-library/react";
import type { ReactNode } from "react";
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
