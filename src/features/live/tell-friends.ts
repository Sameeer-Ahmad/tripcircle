import type { Prisma } from "@/generated/prisma/client";
import { changeEvent, getTripTopic, type TripNews } from "@/lib/live";

type TellFriendsOptions = { tripId: string; userId: string; news?: string };

export async function tellFriends(
  tx: Prisma.TransactionClient,
  { tripId, userId, news }: TellFriendsOptions,
) {
  const person = await tx.person.findUnique({ where: { id: userId } });
  const message: TripNews = {
    userId,
    text: news ? `${person?.name || "Someone"} ${news}` : "",
  };

  await tx.$executeRaw`
    SELECT realtime.send(
      ${JSON.stringify(message)}::jsonb,
      ${changeEvent},
      ${getTripTopic(tripId)},
      true
    )
  `;
}
