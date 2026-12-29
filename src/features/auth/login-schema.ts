import { z } from "zod";
import {
  getPasswordStrength,
  weakPassword,
} from "@/features/auth/password-strength";
import { personNameSchema } from "@/features/friends/person-name";

const maxPasswordBytes = 72;

export const emailSchema = z
  .string()
  .trim()
  .toLowerCase()
  .pipe(z.email("Type a correct email address."));

const savedPasswordSchema = z.string().min(1, "Type your password.");

export const newPasswordSchema = z
  .string()
  .min(1, "Type a password.")
  .refine(
    (password) => new Blob([password]).size <= maxPasswordBytes,
    "Use a shorter password.",
  )
  .refine((password) => getPasswordStrength(password) !== "Weak", weakPassword);

export const loginSchema = z.object({
  email: emailSchema,
  password: savedPasswordSchema,
});

export const newAccountSchema = z.object({
  name: personNameSchema,
  email: emailSchema,
  password: newPasswordSchema,
});

export const passwordChangeSchema = z.object({
  currentPassword: savedPasswordSchema,
  password: newPasswordSchema,
});

export type LoginDetails = z.infer<typeof loginSchema>;
export type NewAccount = z.infer<typeof newAccountSchema>;
export type PasswordChange = z.infer<typeof passwordChangeSchema>;
