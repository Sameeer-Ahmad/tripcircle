"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { FormMessage } from "@/components/ui/form-message";
import { TextField } from "@/components/ui/text-field";
import { emailSchema } from "@/features/auth/login-schema";
import { sendPasswordLink } from "@/features/auth/sign-in";
import { useFocusWrongField } from "@/hooks/use-focus-wrong-field";
import { useSave } from "@/hooks/use-save";
import { focusWhenShown } from "@/lib/focus-when-shown";

type Problems = { email?: string; form?: string };

export function PasswordLinkForm() {
  const { isSaving, save } = useSave();
  const [email, setEmail] = useState("");
  const [problems, setProblems] = useState<Problems>({});
  const [isSent, setIsSent] = useState(false);
  const formRef = useFocusWrongField(problems);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = emailSchema.safeParse(email);
    setProblems({ email: address.error?.issues[0].message });
    if (!address.success) return;

    save(() => sendPasswordLink(address.data), {
      onSaved: () => setIsSent(true),
      onProblem: (form) => setProblems({ form }),
    });
  }

  if (isSent)
    return (
      <div
        ref={focusWhenShown}
        role="status"
        tabIndex={-1}
        className="grid gap-3 outline-none"
      >
        <h2 className="font-heading text-3xl font-bold">Check your email</h2>
        <p className="wrap-anywhere">
          If {email.trim()} has an account, we sent a link to it. The link works
          for one hour.
        </p>
      </div>
    );

  return (
    <form
      ref={formRef}
      method="post"
      noValidate
      onSubmit={handleSubmit}
      className="grid gap-5"
    >
      {problems.form && <FormMessage>{problems.form}</FormMessage>}
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        error={problems.email}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Sending..." : "Send me a link"}
      </Button>
    </form>
  );
}
