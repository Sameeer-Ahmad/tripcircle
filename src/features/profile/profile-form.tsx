"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { saveMyName } from "@/features/friends/friend-actions";
import { maxPersonNameLength } from "@/features/friends/person-name";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";

export function ProfileForm({ savedName }: { savedName: string }) {
  const showToast = useToast();
  const { isSaving, save } = useSave();
  const [name, setName] = useState(savedName);
  const [problem, setProblem] = useState("");

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    save(() => saveMyName(name), {
      onSaved: () => showToast({ message: "Your name is saved." }),
      onProblem: setProblem,
    });
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      className="flex w-full items-start gap-3"
    >
      <div className="grow">
        <TextField
          label="Your name"
          autoComplete="given-name"
          maxLength={maxPersonNameLength}
          value={name}
          error={problem || undefined}
          onChange={(event) => setName(event.target.value)}
        />
      </div>
      <Button type="submit" disabled={isSaving} className="mt-7.5">
        Save
      </Button>
    </form>
  );
}
