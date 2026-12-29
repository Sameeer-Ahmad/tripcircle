"use client";

import { Plus } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { addPackingItem } from "@/features/packing/packing-actions";
import { PackingFields } from "@/features/packing/packing-fields";
import type { PackingItemDetails } from "@/features/packing/packing-schema";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function NewItemForm() {
  const { id: tripId } = useTripPlan();
  const { isSaving, save } = useSave();
  const showToast = useToast();
  const [item, setItem] = useState<PackingItemDetails>({
    text: "",
    broughtById: null,
  });

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    event.currentTarget.querySelector("input")?.focus();
    setItem({ ...item, text: "" });
    save(() => addPackingItem(tripId, item), {
      onProblem: (message) => {
        setItem((newItem) => ({ ...newItem, text: newItem.text || item.text }));
        showToast({ message, isError: true });
      },
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-4 rounded-3xl bg-white p-5"
    >
      <PackingFields item={item} onChange={setItem} />
      <Button type="submit" disabled={isSaving} className="justify-self-start">
        <Plus className="size-5" aria-hidden />
        Add to the list
      </Button>
    </form>
  );
}
