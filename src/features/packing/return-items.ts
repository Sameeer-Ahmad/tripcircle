import type { Transaction } from "@/features/trips/change-trip";

export async function returnItemsToEveryone(
  tx: Transaction,
  tripId: string,
  userId: string,
) {
  await tx.packingItem.updateMany({
    where: { tripId, broughtById: userId },
    data: { broughtById: null },
  });
}
