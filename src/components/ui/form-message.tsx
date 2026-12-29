function focusWhenShown(element: HTMLElement | null) {
  element?.focus();
}

export function FormMessage({ children }: { children: string }) {
  return (
    <p
      ref={focusWhenShown}
      role="alert"
      tabIndex={-1}
      className="bg-danger/10 text-danger rounded-2xl px-4 py-3 font-semibold outline-none"
    >
      {children}
    </p>
  );
}
