import { z } from "zod";

export const maxPersonNameLength = 40;

export const personNameSchema = z
  .string()
  .trim()
  .min(1, "Type your name first.")
  .max(maxPersonNameLength, "Use a shorter name.");
