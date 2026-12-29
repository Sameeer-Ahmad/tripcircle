"use client";

import { useId, type ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { closeDialog, useModal } from "@/hooks/use-modal";

type ConfirmDialogProps = {
  title: string;
  confirmLabel: string;
  cancelLabel?: string;
  onConfirm: () => void;
  onClose: () => void;
  children: ReactNode;
};

export function ConfirmDialog({
  title,
  confirmLabel,
  cancelLabel = "Cancel",
  onConfirm,
  onClose,
  children,
}: ConfirmDialogProps) {
  const id = useId();
  const modal = useModal(onClose);

  return (
    <dialog
      {...modal}
      role="alertdialog"
      aria-labelledby={`${id}-title`}
      aria-describedby={`${id}-text`}
      className="text-ink backdrop:bg-ink/60 m-auto w-[calc(100%-2rem)] max-w-sm rounded-3xl bg-white p-6"
    >
      <h2
        id={`${id}-title`}
        className="font-heading text-2xl font-bold wrap-anywhere"
      >
        {title}
      </h2>
      <div id={`${id}-text`} className="text-muted mt-2">
        {children}
      </div>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button
          variant="outline"
          onClick={(event) => closeDialog(event.currentTarget)}
        >
          {cancelLabel}
        </Button>
        <Button
          onClick={(event) => {
            closeDialog(event.currentTarget);
            onConfirm();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </dialog>
  );
}
