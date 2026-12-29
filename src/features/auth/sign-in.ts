import { getLoginProblem } from "@/features/auth/login-problems";
import type {
  LoginDetails,
  NewAccount,
  PasswordChange,
} from "@/features/auth/login-schema";
import { createClient } from "@/lib/supabase/browser";

export async function createAccount({ name, ...details }: NewAccount) {
  const { error } = await createClient().auth.signUp({
    ...details,
    options: { data: { name } },
  });
  if (error) return getLoginProblem(error);
}

export async function logIn(details: LoginDetails) {
  const { error } = await createClient().auth.signInWithPassword(details);
  if (error) return getLoginProblem(error);
}

export async function logOut() {
  await createClient().auth.signOut({ scope: "local" });
  return undefined;
}

export async function changePassword({
  currentPassword,
  password,
}: PasswordChange) {
  const { error } = await createClient().auth.updateUser({
    password,
    current_password: currentPassword,
  });
  if (error) return getLoginProblem(error);
}

export async function sendPasswordLink(email: string) {
  const { error } = await createClient().auth.resetPasswordForEmail(email);
  if (error) return getLoginProblem(error);
}

export async function openPasswordLink(linkToken: string) {
  const { error } = await createClient().auth.verifyOtp({
    type: "recovery",
    token_hash: linkToken,
  });
  if (error) return getLoginProblem(error);
}

export async function saveNewPassword(password: string) {
  const { auth } = createClient();
  const { error } = await auth.updateUser({ password });
  if (error && error.code !== "same_password") return getLoginProblem(error);

  const { data } = await auth.getSession();
  return logIn({ email: data.session?.user.email ?? "", password });
}
