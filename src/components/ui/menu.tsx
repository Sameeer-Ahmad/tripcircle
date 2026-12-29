"use client";

import { Ellipsis, type LucideIcon } from "lucide-react";
import { useId, useRef, type KeyboardEvent, type ToggleEvent } from "react";
import { cn } from "@/lib/cn";

type MenuItem = {
  label: string;
  icon: LucideIcon;
  onSelect: () => void;
};

type MenuProps = {
  label: string;
  items: MenuItem[];
  className?: string;
};

export function Menu({ label, items, className }: MenuProps) {
  const id = useId();
  const menuRef = useRef<HTMLDivElement>(null);

  function getButtons() {
    return Array.from(menuRef.current?.querySelectorAll("button") ?? []);
  }

  function handleToggle(event: ToggleEvent) {
    if (event.newState === "open") getButtons()[0]?.focus();
  }

  function handleKeyDown(event: KeyboardEvent) {
    const buttons = getButtons();
    const current = buttons.findIndex(
      (button) => button === document.activeElement,
    );

    if (event.key === "Tab") menuRef.current?.hidePopover();
    if (event.key === "ArrowDown") buttons[current + 1]?.focus();
    if (event.key === "ArrowUp") buttons[current - 1]?.focus();
    if (event.key.startsWith("Arrow")) event.preventDefault();
  }

  return (
    <>
      <button
        type="button"
        popoverTarget={id}
        aria-label={label}
        aria-haspopup="menu"
        style={{ anchorName: `--${id}` }}
        className={cn(
          "hover:bg-ink/5 inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full",
          className,
        )}
      >
        <Ellipsis className="size-5" aria-hidden />
      </button>
      <div
        ref={menuRef}
        id={id}
        popover="auto"
        role="menu"
        aria-label={label}
        style={{ positionAnchor: `--${id}` }}
        onToggle={handleToggle}
        onKeyDown={handleKeyDown}
        className="popover-menu border-line text-ink min-w-48 rounded-2xl border bg-white p-1.5 shadow-lg"
      >
        {items.map(({ label, icon: Icon, onSelect }) => (
          <button
            key={label}
            type="button"
            role="menuitem"
            tabIndex={-1}
            onClick={() => {
              menuRef.current?.hidePopover();
              onSelect();
            }}
            className="hover:bg-panel focus-visible:bg-panel flex min-h-11 w-full cursor-pointer items-center gap-3 rounded-xl px-3 text-left font-semibold"
          >
            <Icon className="text-muted size-5" aria-hidden />
            {label}
          </button>
        ))}
      </div>
    </>
  );
}
