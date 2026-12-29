import { db } from "@/lib/db";
import { createAdminClient } from "@/lib/supabase/admin";

export async function deleteLogin(userId: string) {
  const { error } = await createAdminClient().auth.admin.deleteUser(userId);
  if (error) throw error;

  await db.$executeRaw`
    DELETE FROM auth.audit_log_entries
    WHERE payload->>'actor_id' = ${userId}
      OR payload->'traits'->>'user_id' = ${userId}
  `;
}
