"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { deleteAccount } from "@/features/profile/account-actions";
import { useSave } from "@/hooks/use-save";
import { openFreshPage } from "@/lib/open-fresh-page";
import { createClient } from "@/lib/supabase/browser";

export function DeleteAccountButton() {
  const { isSaving, save } = useSave();
  const [isOpen, setIsOpen] = useState(false);

  async function deleteAndLeave() {
    await deleteAccount();
    await createClient().auth.signOut({ scope: "local" });
    return undefined;
  }

  function handleConfirm() {
    save(deleteAndLeave, { onSaved: () => openFreshPage("/") });
  }

  return (
    <>
      <Button
        variant="outline"
        className="text-danger"
        disabled={isSaving}
        onClick={() => setIsOpen(true)}
      >
        {isSaving ? "Deleting..." : "Delete my account"}
      </Button>
      {isOpen && (
        <ConfirmDialog
          title="Delete your account?"
          confirmLabel="Yes, delete"
          cancelLabel="Keep it"
          onConfirm={handleConfirm}
          onClose={() => setIsOpen(false)}
        >
          Your trips are deleted for everyone in them. You can&apos;t undo this.
        </ConfirmDialog>
      )}
    </>
  );
}
