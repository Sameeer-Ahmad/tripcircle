"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { emailSchema } from "@/features/auth/login-schema";
import { sendPasswordLink } from "@/features/auth/sign-in";
import { useSave } from "@/hooks/use-save";

export function PasswordLinkForm() {
  const { isSaving, save } = useSave();
  const [email, setEmail] = useState("");
  const [problem, setProblem] = useState<string>();
  const [isSent, setIsSent] = useState(false);

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    const address = emailSchema.safeParse(email);
    setProblem(address.error?.issues[0].message);
    if (!address.success) return;

    save(() => sendPasswordLink(address.data), {
      onSaved: () => setIsSent(true),
      onProblem: setProblem,
    });
  }

  if (isSent)
    return (
      <div role="status" className="grid gap-3">
        <h2 className="font-heading text-3xl font-bold">Check your email</h2>
        <p className="wrap-anywhere">
          If {email.trim()} has an account, we sent a link to it. The link works
          for one hour.
        </p>
      </div>
    );

  return (
    <form noValidate onSubmit={handleSubmit} className="grid gap-5">
      <TextField
        label="Email"
        type="email"
        autoComplete="email"
        value={email}
        error={problem}
        onChange={(event) => setEmail(event.target.value)}
      />
      <Button type="submit" disabled={isSaving}>
        {isSaving ? "Sending..." : "Send me a link"}
      </Button>
    </form>
  );
}
