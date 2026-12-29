import { redirect } from "next/navigation";
import { getMe, hasAccount } from "@/features/auth/session";
import { db } from "@/lib/db";

export async function addMe() {
  const { id, name } = await getMe();
  if (!(await hasAccount())) redirect("/login");
  await db.person.createMany({ data: { id, name }, skipDuplicates: true });
}
