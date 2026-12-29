"use client";

import { useState } from "react";
import { PasswordField } from "@/features/auth/password-field";
import {
  getPasswordStrength,
  passwordHint,
  weakPassword,
} from "@/features/auth/password-strength";
import { StrengthBars } from "@/features/auth/strength-bars";

type NewPasswordFieldProps = { label: string; error?: string };

export function NewPasswordField({ label, error }: NewPasswordFieldProps) {
  const [password, setPassword] = useState("");
  const isFixed =
    error === weakPassword && getPasswordStrength(password) !== "Weak";

  return (
    <div className="grid gap-2">
      <PasswordField
        label={label}
        name="password"
        autoComplete="new-password"
        hint={passwordHint}
        error={isFixed ? undefined : error}
        onChange={(event) => setPassword(event.target.value)}
      />
      <StrengthBars password={password} />
    </div>
  );
}
