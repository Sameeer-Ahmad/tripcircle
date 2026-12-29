import type { Prisma } from "@/generated/prisma/client";
import type { FriendRole } from "@/lib/roles";

export function makeNewLink(
  tx: Prisma.TransactionClient,
  tripId: string,
  role: FriendRole,
) {
  return tx.invite.update({
    where: { tripId_role: { tripId, role } },
    data: { token: crypto.randomUUID() },
  });
}
