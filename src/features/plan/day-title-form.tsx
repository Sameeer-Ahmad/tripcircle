"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { CancelButton, Dialog, DialogForm } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form-message";
import { TextField } from "@/components/ui/text-field";
import { renameDay } from "@/features/plan/day-actions";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { maxNameLength } from "@/lib/text";
import type { TripDayInfo } from "@/lib/trip-days";

type DayTitleFormProps = {
  day: TripDayInfo;
  onClose: () => void;
};

export function DayTitleForm({ day, onClose }: DayTitleFormProps) {
  const { id } = useTripPlan();
  const { isSaving, save } = useSave();
  const [title, setTitle] = useState(day.title);
  const [problem, setProblem] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    save(() => renameDay(id, day.dayNumber, title), {
      onSaved: onClose,
      onProblem: setProblem,
    });
  }

  return (
    <Dialog title={`Title of day ${day.dayNumber}`} onClose={onClose}>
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
        <TextField
          label="What is this day about?"
          placeholder="Drive to the hills"
          autoComplete="off"
          maxLength={maxNameLength}
          value={title}
          onChange={(event) => setTitle(event.target.value)}
        />
      </DialogForm>
    </Dialog>
  );
}
