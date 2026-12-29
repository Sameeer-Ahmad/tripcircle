import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export const inputClass =
  "min-h-12 w-full min-w-0 rounded-2xl border border-field bg-white px-3.5 placeholder:text-muted aria-invalid:border-danger";

type FieldProps = {
  id: string;
  label: string;
  message?: string;
  isError?: boolean;
  children: ReactNode;
};

export function Field({ id, label, message, isError, children }: FieldProps) {
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <label htmlFor={id} className="font-semibold">
        {label}
      </label>
      {children}
      {message && (
        <p
          id={`${id}-message`}
          className={cn("text-muted text-sm", isError && "text-danger")}
        >
          {message}
        </p>
      )}
    </div>
  );
}
