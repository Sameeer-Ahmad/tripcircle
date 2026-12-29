"use client";

import { Plus } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { TripForm } from "@/features/trips/trip-form";

export function NewTripButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <Button variant="dark" onClick={() => setIsOpen(true)}>
        <Plus className="size-5" aria-hidden />
        New trip
      </Button>
      {isOpen && <TripForm onClose={() => setIsOpen(false)} />}
    </>
  );
}
