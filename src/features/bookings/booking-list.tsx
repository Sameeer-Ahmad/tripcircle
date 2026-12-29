"use client";

import { Plus, Ticket } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BookingCard } from "@/features/bookings/booking-card";
import { BookingForm } from "@/features/bookings/booking-form";
import type { Booking } from "@/features/bookings/booking-queries";
import { DayLabel } from "@/features/plan/day-label";

export function BookingList({ bookings }: { bookings: Booking[] }) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const dayNumbers = new Set(bookings.map(({ dayNumber }) => dayNumber));

  const addButton = (
    <Button
      variant="dark"
      className="justify-self-start"
      onClick={() => setIsFormOpen(true)}
    >
      <Plus className="size-5" aria-hidden />
      Add a booking
    </Button>
  );

  return (
    <div className="grid gap-6">
      <p className="text-lg">
        Keep hotel, train and ticket papers here. Only the owner and helpers can
        see them.
      </p>
      {bookings.length > 0 ? (
        addButton
      ) : (
        <EmptyState
          icon={Ticket}
          title="No bookings yet"
          description="Add your hotel first, so nobody has to search for it at the door."
          action={addButton}
        />
      )}
      {[...dayNumbers].map((dayNumber) => (
        <section key={dayNumber} className="grid gap-3">
          <DayLabel dayNumber={dayNumber} nameWithoutDay="Whole trip" />
          <ul className="grid gap-3">
            {bookings
              .filter((booking) => booking.dayNumber === dayNumber)
              .map((booking) => (
                <BookingCard key={booking.id} booking={booking} />
              ))}
          </ul>
        </section>
      ))}
      {isFormOpen && <BookingForm onClose={() => setIsFormOpen(false)} />}
    </div>
  );
}
