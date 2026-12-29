"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { newPasswordSchema } from "@/features/auth/login-schema";
import { NewPasswordField } from "@/features/auth/new-password-field";
import { saveNewPassword } from "@/features/auth/sign-in";
import { useSave } from "@/hooks/use-save";
import { openFreshPage } from "@/lib/open-fresh-page";

export function NewPasswordForm({ linkToken }: { linkToken: string }) {
  const { isSaving, save } = useSave();
  const [problem, setProblem] = useState<string>();

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = newPasswordSchema.safeParse(
      new FormData(event.currentTarget).get("password"),
    );
    setProblem(newPassword.error?.issues[0].message);
    if (!newPassword.success) return;

    save(() => saveNewPassword(linkToken, newPassword.data), {
      onSaved: () => openFreshPage("/trips"),
      onProblem: setProblem,
    });
  }

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <NewPasswordField label="New password" error={problem} />
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : "Save and log in"}
      </Button>
    </form>
  );
}
