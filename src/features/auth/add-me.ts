import { getMe } from "@/features/auth/session";
import { db } from "@/lib/db";

export async function addMe() {
  const { id, name } = await getMe();
  await db.person.upsert({
    where: { id },
    create: { id, name },
    update: {},
  });
}
