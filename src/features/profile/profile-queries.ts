import { cache } from "react";
import { getMe } from "@/features/auth/session";
import { db } from "@/lib/db";

export const getProfile = cache(async () => {
  const { id, email, name } = await getMe();
  const person = await db.person.findUnique({ where: { id } });
  return { email, name: person?.name ?? name };
});
