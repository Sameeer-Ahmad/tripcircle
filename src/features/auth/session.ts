import { io } from "next/cache";
import { redirect } from "next/navigation";
import { personNameSchema } from "@/features/friends/person-name";
import { createClient } from "@/lib/supabase/server";

async function findLogin() {
  await io();
  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  return data?.claims.email ? data.claims : undefined;
}

export async function findUserId() {
  return (await findLogin())?.sub;
}

export async function getMe() {
  const login = await findLogin();
  if (!login) redirect("/login");

  const { sub: id, email, user_metadata: details } = login;
  const name = personNameSchema.catch("Someone").parse(details?.name);
  return { id, email, name };
}

export async function hasAccount() {
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user !== null;
}

export async function getUserId() {
  return (await getMe()).id;
}
