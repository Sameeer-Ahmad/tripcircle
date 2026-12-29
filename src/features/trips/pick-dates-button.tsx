"use client";

import { useState } from "react";
import { TripForm } from "@/features/trips/trip-form";
import type { TripCardInfo } from "@/features/trips/trip-queries";

type PickDatesButtonProps = { trip: TripCardInfo; color: string };

export function PickDatesButton({ trip, color }: PickDatesButtonProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-label={`Pick dates for ${trip.name}`}
        onClick={() => setIsOpen(true)}
        style={{ backgroundColor: color }}
        className="relative z-1 min-h-11 cursor-pointer rounded-full px-4 font-bold text-white"
      >
        Pick dates
      </button>
      {isOpen && <TripForm trip={trip} onClose={() => setIsOpen(false)} />}
    </>
  );
}
