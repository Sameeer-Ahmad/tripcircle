"use client";

import { useState, type SubmitEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { CancelButton, Dialog, DialogForm } from "@/components/ui/dialog";
import { FormMessage } from "@/components/ui/form-message";
import { FormLink } from "@/features/auth/form-link";
import { passwordChangeSchema } from "@/features/auth/login-schema";
import { NewPasswordField } from "@/features/auth/new-password-field";
import { PasswordField } from "@/features/auth/password-field";
import { changePassword } from "@/features/auth/sign-in";
import { useFocusWrongField } from "@/hooks/use-focus-wrong-field";
import { useSave } from "@/hooks/use-save";
import { useToast } from "@/hooks/use-toast";

type Problems = {
  currentPassword?: string[];
  password?: string[];
  form?: string;
};

export function ChangePasswordForm({ onClose }: { onClose: () => void }) {
  const showToast = useToast();
  const { isSaving, save } = useSave();
  const [problems, setProblems] = useState<Problems>({});
  const formRef = useFocusWrongField(problems);

  function handleSaved() {
    onClose();
    showToast({ message: "Your password is changed." });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    const passwords = passwordChangeSchema.safeParse(fields);
    if (!passwords.success) {
      setProblems(z.flattenError(passwords.error).fieldErrors);
      return;
    }

    setProblems({});
    save(() => changePassword(passwords.data), {
      onSaved: handleSaved,
      onProblem: (form) => setProblems({ form }),
    });
  }

  return (
    <Dialog title="Change password" onClose={onClose}>
      <DialogForm
        ref={formRef}
        onSubmit={handleSubmit}
        footer={
          <>
            <CancelButton />
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </>
        }
      >
        {problems.form && <FormMessage>{problems.form}</FormMessage>}
        <div className="grid justify-items-start">
          <div className="w-full">
            <PasswordField
              label="Current password"
              name="currentPassword"
              autoComplete="current-password"
              error={problems.currentPassword?.[0]}
            />
          </div>
          <FormLink href="/forgot-password">
            Forgot your current password?
          </FormLink>
        </div>
        <NewPasswordField label="New password" error={problems.password?.[0]} />
      </DialogForm>
    </Dialog>
  );
}
