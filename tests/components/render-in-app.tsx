import { render } from "@testing-library/react";
import type { ReactNode } from "react";
import { ToastContext } from "@/hooks/use-toast";

export function renderInApp(content: ReactNode) {
  const showToast = jest.fn();
  const { container } = render(
    <ToastContext value={showToast}>{content}</ToastContext>,
  );
  return { container, showToast };
}
