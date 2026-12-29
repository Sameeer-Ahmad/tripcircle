"use client";

import { Pencil, Trash2 } from "lucide-react";
import { useState } from "react";
import { ConfirmDialog } from "@/components/ui/confirm-dialog";
import { Menu } from "@/components/ui/menu";
import { deleteBooking } from "@/features/bookings/booking-actions";
import { BookingForm } from "@/features/bookings/booking-form";
import type { Booking } from "@/features/bookings/booking-queries";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function BookingMenu({ booking }: { booking: Booking }) {
  const { id: tripId } = useTripPlan();
  const { save } = useSave();
  const [openDialog, setOpenDialog] = useState<"form" | "delete">();

  function closeDialog() {
    setOpenDialog(undefined);
  }

  return (
    <>
      <Menu
        label={`More for ${booking.title}`}
        items={[
          {
            label: "Change",
            icon: Pencil,
            onSelect: () => setOpenDialog("form"),
          },
          {
            label: "Delete",
            icon: Trash2,
            onSelect: () => setOpenDialog("delete"),
          },
        ]}
      />
      {openDialog === "form" && (
        <BookingForm booking={booking} onClose={closeDialog} />
      )}
      {openDialog === "delete" && (
        <ConfirmDialog
          title="Delete this booking?"
          confirmLabel="Yes, delete"
          cancelLabel="Keep it"
          onConfirm={() => save(() => deleteBooking(tripId, booking.id))}
          onClose={closeDialog}
        >
          {booking.paper
            ? "The booking and its paper are deleted."
            : "The booking is deleted for everyone."}
        </ConfirmDialog>
      )}
    </>
  );
}
