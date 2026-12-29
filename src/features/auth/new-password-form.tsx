"use client";

import { useRef, useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { newPasswordSchema } from "@/features/auth/login-schema";
import { NewPasswordField } from "@/features/auth/new-password-field";
import { openPasswordLink, saveNewPassword } from "@/features/auth/sign-in";
import { useFocusWrongField } from "@/hooks/use-focus-wrong-field";
import { useSave } from "@/hooks/use-save";
import { openFreshPage } from "@/lib/open-fresh-page";

type Problems = { password?: string; form?: string };

export function NewPasswordForm({ linkToken }: { linkToken: string }) {
  const { isSaving, save } = useSave();
  const [problems, setProblems] = useState<Problems>({});
  const formRef = useFocusWrongField(problems);
  const isLinkOpen = useRef(false);

  async function openLinkAndSave(password: string) {
    if (!isLinkOpen.current) {
      const problem = await openPasswordLink(linkToken);
      if (problem) return problem;
      isLinkOpen.current = true;
    }
    return saveNewPassword(password);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const newPassword = newPasswordSchema.safeParse(
      new FormData(event.currentTarget).get("password"),
    );
    setProblems({ password: newPassword.error?.issues[0].message });
    if (!newPassword.success) return;

    save(() => openLinkAndSave(newPassword.data), {
      onSaved: () => openFreshPage("/trips"),
      onProblem: (form) => setProblems({ form }),
    });
  }

  return (
    <form
      ref={formRef}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5"
    >
      {problems.form && <FormMessage>{problems.form}</FormMessage>}
      <NewPasswordField label="New password" error={problems.password} />
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Saving..." : "Save and log in"}
      </Button>
    </form>
  );
}
