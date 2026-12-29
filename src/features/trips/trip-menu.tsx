"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu } from "@/components/ui/menu";
import { deleteTrip } from "@/features/trips/trip-actions";
import { TripForm } from "@/features/trips/trip-form";
import type { TripCardInfo } from "@/features/trips/trip-queries";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";

export function TripMenu({ trip }: { trip: TripCardInfo }) {
  const { save } = useSave();
  const showToast = useToast();
  const [openDialog, setOpenDialog] = useState<"edit" | "delete">();
  const closeDialog = () => setOpenDialog(undefined);

  function handleDelete() {
    save(() => deleteTrip(trip.id), {
      onSaved: () => showToast({ message: `${trip.name} deleted` }),
    });
  }

  return (
    <>
      <Menu
        label={`More for ${trip.name}`}
        className="relative z-1 -mr-2"
        items={[
          {
            label: "Edit",
            icon: Pencil,
            onSelect: () => setOpenDialog("edit"),
          },
          {
            label: "Delete",
            icon: Trash2,
            onSelect: () => setOpenDialog("delete"),
          },
        ]}
      />
      {openDialog === "edit" && <TripForm trip={trip} onClose={closeDialog} />}
      {openDialog === "delete" && (
        <ConfirmDialog
          title={`Delete ${trip.name}?`}
          confirmLabel="Yes, delete"
          cancelLabel="Keep it"
          onConfirm={handleDelete}
          onClose={closeDialog}
        >
          All its places and days are deleted too. You can&apos;t get them back.
        </ConfirmDialog>
      )}
    </>
  );
}
