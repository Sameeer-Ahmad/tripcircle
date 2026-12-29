"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { CancelButton, Dialog, DialogForm } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form-message";
import { TextField } from "@/components/ui/text-field";
import { createTrip, updateTrip } from "@/features/trips/trip-actions";
import type { TripDetails } from "@/features/trips/trip-schema";
import { useSave } from "@/hooks/use-save";
import { maxNameLength } from "@/lib/text";

type TripFormProps = {
  trip?: TripDetails & { id: string };
  onClose: () => void;
};

export function TripForm({ trip, onClose }: TripFormProps) {
  const { isSaving, save } = useSave();
  const [name, setName] = useState(trip?.name ?? "");
  const [startDate, setStartDate] = useState(trip?.startDate ?? "");
  const [endDate, setEndDate] = useState(trip?.endDate ?? "");
  const [problem, setProblem] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    const details = { name, startDate, endDate };

    save(() => (trip ? updateTrip(trip.id, details) : createTrip(details)), {
      onSaved: onClose,
      onProblem: setProblem,
    });
  }

  return (
    <Dialog
      title={trip ? "Change your trip" : "Where are you going?"}
      onClose={onClose}
    >
      <DialogForm
        onSubmit={handleSubmit}
        footer={
          <>
            <CancelButton />
            <Button type="submit" disabled={isSaving}>
              {trip ? "Save" : "Create trip"}
            </Button>
          </>
        }
      >
        {problem && <FormMessage>{problem}</FormMessage>}
        <TextField
          label="Trip name"
          placeholder="Goa with friends"
          autoComplete="off"
          maxLength={maxNameLength}
          value={name}
          onChange={(event) => setName(event.target.value)}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <TextField
            label="First day"
            type="date"
            value={startDate}
            onChange={(event) => setStartDate(event.target.value)}
          />
          <TextField
            label="Last day"
            type="date"
            value={endDate}
            onChange={(event) => setEndDate(event.target.value)}
          />
        </div>
        <p className="text-muted text-sm">
          Don&apos;t know the dates yet? Leave them empty and add them later.
        </p>
      </DialogForm>
    </Dialog>
  );
}
