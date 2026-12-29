"use client";

import { Plus } from "lucide-react";
import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { CancelButton, Dialog, DialogForm } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form-message";
import { TextField } from "@/components/ui/text-field";
import { createPoll } from "@/features/votes/poll-actions";
import {
  maxOptionLength,
  maxOptions,
  maxQuestionLength,
} from "@/features/votes/poll-schema";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function PollForm({ onClose }: { onClose: () => void }) {
  const { id } = useTripPlan();
  const { isSaving, save } = useSave();
  const [question, setQuestion] = useState("");
  const [options, setOptions] = useState(["", ""]);
  const [problem, setProblem] = useState("");

  function changeOption(changedIndex: number, text: string) {
    setOptions(
      options.map((option, index) => (index === changedIndex ? text : option)),
    );
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    save(() => createPoll(id, { question, options }), {
      onSaved: onClose,
      onProblem: setProblem,
    });
  }

  return (
    <Dialog title="Start a vote" onClose={onClose}>
      <DialogForm
        onSubmit={handleSubmit}
        footer={
          <>
            <CancelButton />
            <Button type="submit" disabled={isSaving}>
              Start
            </Button>
          </>
        }
      >
        {problem && <FormMessage>{problem}</FormMessage>}
        <TextField
          label="Question"
          placeholder="Where do we stay?"
          autoComplete="off"
          maxLength={maxQuestionLength}
          value={question}
          onChange={(event) => setQuestion(event.target.value)}
        />
        {options.map((option, index) => (
          <TextField
            key={index}
            label={`Answer ${index + 1}`}
            autoComplete="off"
            maxLength={maxOptionLength}
            value={option}
            onChange={(event) => changeOption(index, event.target.value)}
          />
        ))}
        {options.length < maxOptions && (
          <Button
            variant="outline"
            onClick={() => setOptions([...options, ""])}
          >
            <Plus className="size-5" aria-hidden />
            Add an answer
          </Button>
        )}
      </DialogForm>
    </Dialog>
  );
}
