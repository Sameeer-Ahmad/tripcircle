import { act, renderHook, screen } from "@testing-library/react";
import { ToastProvider } from "@/components/ui/toast-provider";
import { useToast, type Toast } from "@/hooks/use-toast";

const problem = { message: "That wasn't saved.", isError: true };
const undo = {
  message: "Pin moved",
  action: { label: "Undo", onSelect: jest.fn() },
};

function show(...toasts: Toast[]) {
  const { result } = renderHook(useToast, { wrapper: ToastProvider });
  toasts.forEach((toast) => act(() => result.current(toast)));
}

beforeAll(() => {
  HTMLElement.prototype.showPopover = jest.fn();
  HTMLElement.prototype.hidePopover = jest.fn();
});

test("a third message takes the place of the oldest one", () => {
  show({ message: "One" }, { message: "Two" }, { message: "Three" });

  expect(screen.queryByText("One")).toBeNull();
  expect(screen.getByText("Two")).toBeInTheDocument();
  expect(screen.getByText("Three")).toBeInTheDocument();
});

test.each([problem, undo])(
  "news of friends don't push away “$message”",
  (mine) => {
    show(mine, { message: "Asha added a day" }, { message: "Rahul voted" });

    expect(screen.getByText(mine.message)).toBeInTheDocument();
    expect(screen.queryByText("Asha added a day")).toBeNull();
    expect(screen.getByText("Rahul voted")).toBeInTheDocument();
  },
);
