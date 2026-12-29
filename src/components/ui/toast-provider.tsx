"use client";

import { X } from "lucide-react";
import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { IconButton } from "@/components/ui/icon-button";
import { ToastContext, type Toast } from "@/hooks/use-toast";
import { cn } from "@/lib/cn";

type ShownToast = Toast & { id: number };

const maxToasts = 2;
const showForMs = 6000;

function addToast(toasts: ShownToast[], newToast: ShownToast) {
  const allToasts = [...toasts, newToast];
  if (allToasts.length <= maxToasts) return allToasts;

  const oldest =
    allToasts.find(({ isError, action }) => !isError && !action) ??
    allToasts[0];
  return allToasts.filter((toast) => toast !== oldest);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const listRef = useRef<HTMLDivElement>(null);
  const [toasts, setToasts] = useState<ShownToast[]>([]);

  useEffect(() => {
    const list = listRef.current;
    list?.showPopover();
    return () => list?.hidePopover();
  }, [toasts]);

  const showToast = useCallback((toast: Toast) => {
    const newToast = { ...toast, id: Date.now() + Math.random() };
    setToasts((toasts) => addToast(toasts, newToast));
  }, []);

  const closeToast = useCallback((id: number) => {
    setToasts((toasts) => toasts.filter((toast) => toast.id !== id));
  }, []);

  return (
    <ToastContext value={showToast}>
      {children}
      <div
        ref={listRef}
        popover="manual"
        aria-live="polite"
        className="pointer-events-none inset-x-4 top-auto bottom-24 m-0 w-auto justify-items-center gap-2 bg-transparent open:grid lg:bottom-6"
      >
        {toasts.map((toast) => (
          <ToastCard key={toast.id} toast={toast} onClose={closeToast} />
        ))}
      </div>
    </ToastContext>
  );
}

type ToastCardProps = {
  toast: ShownToast;
  onClose: (id: number) => void;
};

function ToastCard({ toast, onClose }: ToastCardProps) {
  const { id, message, isError, action } = toast;

  useEffect(() => {
    const timer = setTimeout(() => onClose(id), showForMs);
    return () => clearTimeout(timer);
  }, [id, onClose]);

  return (
    <div
      className={cn(
        "bg-ink pointer-events-auto flex w-full max-w-md items-center gap-2 rounded-2xl py-1 pr-1 pl-5 text-white shadow-lg",
        isError && "bg-danger",
      )}
    >
      <p className="min-w-0 flex-1 py-2 font-semibold wrap-anywhere">
        {message}
      </p>
      {action && (
        <button
          type="button"
          onClick={() => {
            onClose(id);
            action.onSelect();
          }}
          className="text-sun min-h-11 cursor-pointer px-2 font-bold underline underline-offset-4"
        >
          {action.label}
        </button>
      )}
      <IconButton
        label="Close message"
        icon={X}
        onClick={() => onClose(id)}
        className="text-white hover:bg-white/10 hover:text-white"
      />
    </div>
  );
}
