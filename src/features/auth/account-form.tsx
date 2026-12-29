"use client";

import { useState, type SubmitEvent } from "react";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { TextField } from "@/components/ui/text-field";
import { loginSchema, newAccountSchema } from "@/features/auth/login-schema";
import { NewPasswordField } from "@/features/auth/new-password-field";
import { PasswordField } from "@/features/auth/password-field";
import { createAccount, logIn } from "@/features/auth/sign-in";
import { maxPersonNameLength } from "@/features/friends/person-name";
import { useFocusWrongField } from "@/hooks/use-focus-wrong-field";
import { useSave, type SaveResult } from "@/hooks/use-save";
import { openFreshPage } from "@/lib/open-fresh-page";

type AccountFormProps = { isNew?: boolean; nextPath: string };

type Problems = {
  name?: string[];
  email?: string[];
  password?: string[];
  form?: string;
};

export function AccountForm({ isNew, nextPath }: AccountFormProps) {
  const { isSaving, save } = useSave();
  const [problems, setProblems] = useState<Problems>({});
  const formRef = useFocusWrongField(problems);

  function send<Details>(
    details: z.ZodSafeParseResult<Details>,
    enter: (details: Details) => SaveResult,
  ) {
    if (!details.success) {
      setProblems(z.flattenError(details.error).fieldErrors);
      return;
    }

    setProblems({});
    save(() => enter(details.data), {
      onSaved: () => openFreshPage(nextPath),
      onProblem: (form) => setProblems({ form }),
    });
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const fields = Object.fromEntries(new FormData(event.currentTarget));
    if (isNew) send(newAccountSchema.safeParse(fields), createAccount);
    else send(loginSchema.safeParse(fields), logIn);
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
      {isNew && (
        <TextField
          label="Your name"
          name="name"
          autoComplete="given-name"
          maxLength={maxPersonNameLength}
          hint="Your friends see this name."
          error={problems.name?.[0]}
        />
      )}
      <TextField
        label="Email"
        name="email"
        type="email"
        autoComplete="email"
        error={problems.email?.[0]}
      />
      {isNew ? (
        <NewPasswordField label="Password" error={problems.password?.[0]} />
      ) : (
        <PasswordField
          label="Password"
          name="password"
          autoComplete="current-password"
          error={problems.password?.[0]}
        />
      )}
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "One moment..." : isNew ? "Create account" : "Log in"}
      </Button>
    </form>
  );
}
