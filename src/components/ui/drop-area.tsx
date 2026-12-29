"use client";

import type { LucideIcon } from "lucide-react";
import {
  useState,
  type ChangeEvent,
  type ComponentProps,
  type ReactNode,
} from "react";
import { cn } from "@/lib/cn";

type DropAreaProps = Omit<ComponentProps<"input">, "type"> & {
  icon: LucideIcon;
  onChoose: (files: File[]) => void;
  children: ReactNode;
};

export function DropArea({
  icon: Icon,
  onChoose,
  children,
  ...props
}: DropAreaProps) {
  const [isFileOver, setIsFileOver] = useState(false);

  function handleChange(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.target.files ?? []);
    event.target.value = "";
    if (files.length) onChoose(files);
  }

  return (
    <div
      onDragEnter={() => setIsFileOver(true)}
      onDragLeave={() => setIsFileOver(false)}
      onDrop={() => setIsFileOver(false)}
      className={cn(
        "border-field hover:border-ink has-focus-visible:outline-coral has-aria-invalid:border-danger relative flex min-h-20 items-center gap-3.5 rounded-2xl border-2 border-dashed bg-white p-3.5 transition has-focus-visible:outline-3 has-focus-visible:outline-offset-2",
        isFileOver && "border-action bg-highlight",
      )}
    >
      <input
        type="file"
        title=""
        onChange={handleChange}
        className="absolute inset-0 size-full cursor-pointer opacity-0 disabled:cursor-default"
        {...props}
      />
      <span className="bg-highlight text-action grid size-12 shrink-0 place-items-center rounded-xl">
        <Icon className="size-6" aria-hidden />
      </span>
      {children}
    </div>
  );
}
