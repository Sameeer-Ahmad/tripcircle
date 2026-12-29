import type { AuthError } from "@supabase/supabase-js";

const emailIsTaken = "This email already has an account. Log in instead.";
const tooManyTries = "Too many tries. Wait a few minutes and try again.";

const problems: Record<string, string> = {
  invalid_credentials: "The email or the password is wrong.",
  user_already_exists: emailIsTaken,
  email_exists: emailIsTaken,
  weak_password: "Choose a stronger password.",
  same_password: "This is already your password. Choose a new one.",
  current_password_invalid: "Your current password is wrong.",
  otp_expired: "This link doesn't work any more. Ask for a new one.",
  over_request_rate_limit: tooManyTries,
  over_email_send_rate_limit: tooManyTries,
};

export const loginFailed = "That didn't work. Please try again.";

export function getLoginProblem({ code }: AuthError) {
  return problems[code ?? ""] ?? loginFailed;
}
