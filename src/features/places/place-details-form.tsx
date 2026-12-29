"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { CancelButton, DialogForm } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form-message";
import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import {
  maxNoteLength,
  maxPlaceNameLength,
  type PlaceDetails,
} from "@/features/places/place-schema";
import { useSave, type SaveResult } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import {
  getKindLabel,
  placeKindNames,
  type PlaceKind,
} from "@/lib/place-kinds";
import { getDayName, ideasDay } from "@/lib/trip-days";

type PlaceDetailsFormProps = {
  place: PlaceDetails;
  submitLabel: string;
  onSubmit: (details: PlaceDetails) => SaveResult;
  onSaved: () => void;
};

export function PlaceDetailsForm({
  place,
  submitLabel,
  onSubmit,
  onSaved,
}: PlaceDetailsFormProps) {
  const { days } = useTripPlan();
  const { isSaving, save } = useSave();
  const [details, setDetails] = useState(place);
  const [problem, setProblem] = useState("");
  const dayNumbers = [...days.map(({ dayNumber }) => dayNumber), ideasDay];

  function change(newDetails: Partial<PlaceDetails>) {
    setDetails({ ...details, ...newDetails });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    save(() => onSubmit(details), { onSaved, onProblem: setProblem });
  }

  return (
    <DialogForm
      onSubmit={handleSubmit}
      footer={
        <>
          <CancelButton />
          <Button type="submit" disabled={isSaving}>
            {submitLabel}
          </Button>
        </>
      }
    >
      {problem && <FormMessage>{problem}</FormMessage>}
      <TextField
        label="Name"
        autoComplete="off"
        autoFocus
        maxLength={maxPlaceNameLength}
        value={details.name}
        hint={details.address}
        onChange={(event) => change({ name: event.target.value })}
      />
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="Day"
          value={details.dayNumber}
          onChange={(event) =>
            change({ dayNumber: Number(event.target.value) })
          }
        >
          {dayNumbers.map((dayNumber) => (
            <option key={dayNumber} value={dayNumber}>
              {getDayName(dayNumber)}
            </option>
          ))}
        </SelectField>
        <TextField
          label="Time"
          type="time"
          value={details.time}
          onChange={(event) => change({ time: event.target.value })}
        />
      </div>
      <SelectField
        label="What is it?"
        value={details.kind}
        onChange={(event) => change({ kind: event.target.value as PlaceKind })}
      >
        {placeKindNames.map((kind) => (
          <option key={kind} value={kind}>
            {getKindLabel(kind)}
          </option>
        ))}
      </SelectField>
      <TextField
        label="Note"
        placeholder="Go early, it gets busy"
        autoComplete="off"
        maxLength={maxNoteLength}
        value={details.note}
        onChange={(event) => change({ note: event.target.value })}
      />
    </DialogForm>
  );
}
