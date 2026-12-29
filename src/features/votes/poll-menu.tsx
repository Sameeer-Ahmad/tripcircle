"use client";

import { Lock, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu } from "@/components/ui/menu";
import { closePoll, deletePoll } from "@/features/votes/poll-actions";
import type { Poll } from "@/features/votes/poll-queries";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function PollMenu({ poll }: { poll: Poll }) {
  const { id } = useTripPlan();
  const { save } = useSave();
  const [isDeleting, setIsDeleting] = useState(false);

  const close = {
    label: "Close the vote",
    icon: Lock,
    onSelect: () => save(() => closePoll(id, poll.id)),
  };
  const remove = {
    label: "Delete",
    icon: Trash2,
    onSelect: () => setIsDeleting(true),
  };

  return (
    <>
      <Menu
        label={`More for ${poll.question}`}
        items={poll.isClosed ? [remove] : [close, remove]}
      />
      {isDeleting && (
        <ConfirmDialog
          title="Delete this vote?"
          confirmLabel="Yes, delete"
          cancelLabel="Keep it"
          onConfirm={() => save(() => deletePoll(id, poll.id))}
          onClose={() => setIsDeleting(false)}
        >
          The question and everyone&apos;s votes are deleted.
        </ConfirmDialog>
      )}
    </>
  );
}
