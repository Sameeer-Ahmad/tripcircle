"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { CancelButton, Dialog, DialogForm } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form-message";
import { updatePackingItem } from "@/features/packing/packing-actions";
import { PackingFields } from "@/features/packing/packing-fields";
import type { PackingItem } from "@/features/packing/packing-queries";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";

type ItemDialogProps = { item: PackingItem; onClose: () => void };

export function ItemDialog({ item, onClose }: ItemDialogProps) {
  const { id: tripId } = useTripPlan();
  const { isSaving, save } = useSave();
  const [details, setDetails] = useState({
    text: item.text,
    broughtById: item.broughtById,
  });
  const [problem, setProblem] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    save(() => updatePackingItem(tripId, item.id, details), {
      onSaved: onClose,
      onProblem: setProblem,
    });
  }

  return (
    <Dialog title="Change this thing" onClose={onClose}>
      <DialogForm
        onSubmit={handleSubmit}
        footer={
          <>
            <CancelButton />
            <Button type="submit" disabled={isSaving}>
              Save
            </Button>
          </>
        }
      >
        {problem && <FormMessage>{problem}</FormMessage>}
        <PackingFields
          item={details}
          onChange={({ text, broughtById }) =>
            setDetails({ text, broughtById })
          }
        />
      </DialogForm>
    </Dialog>
  );
}
