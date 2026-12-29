"use client";

import { X } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { IconButton } from "@/components/ui/icon-button";
import { closeDialog, useModal } from "@/hooks/use-modal";
import { cn } from "@/lib/cn";

type DialogProps = {
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function Dialog({ title, onClose, children }: DialogProps) {
  const titleId = useId();
  const modal = useModal(onClose);

  return (
    <dialog
      {...modal}
      aria-labelledby={titleId}
      className="text-ink backdrop:bg-ink/60 mt-auto mb-0 max-h-[92dvh] w-full max-w-full flex-col rounded-t-3xl bg-white open:flex md:m-auto md:max-h-[85dvh] md:max-w-lg md:rounded-3xl"
    >
      <div className="flex items-center justify-between py-3 pr-3 pl-6">
        <h2 id={titleId} className="font-heading text-2xl font-bold">
          {title}
        </h2>
        <IconButton
          label="Close"
          icon={X}
          onClick={(event) => closeDialog(event.currentTarget)}
        />
      </div>
      {children}
    </dialog>
  );
}

export function CancelButton() {
  return (
    <Button
      variant="outline"
      onClick={(event) => closeDialog(event.currentTarget)}
    >
      Cancel
    </Button>
  );
}

type DialogFormProps = ComponentProps<"form"> & { footer: ReactNode };

export function DialogForm({
  footer,
  children,
  className,
  ...props
}: DialogFormProps) {
  return (
    <form
      noValidate
      className={cn("flex min-h-0 flex-1 flex-col", className)}
      {...props}
    >
      <div className="grid min-h-0 flex-1 gap-5 overflow-y-auto px-6 py-2">
        {children}
      </div>
      <div className="grid grid-cols-2 gap-3 px-6 py-5">{footer}</div>
    </form>
  );
}
