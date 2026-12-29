import type { Transaction } from "@/features/trips/change-trip";
import { noDay } from "@/lib/photos";
import { ideasDay, wholeTrip } from "@/lib/trip-days";

export async function getNextPosition(
  tx: Transaction,
  tripId: string,
  dayNumber: number,
) {
  const lastPlace = await tx.place.findFirst({
    where: { tripId, dayNumber },
    orderBy: { position: "desc" },
  });
  return lastPlace ? lastPlace.position + 1 : 0;
}

export async function clearExtraDays(
  tx: Transaction,
  tripId: string,
  dayCount: number,
) {
  const extraDays = { tripId, dayNumber: { gt: dayCount } };
  const extraPlaces = await tx.place.findMany({
    where: extraDays,
    orderBy: [{ dayNumber: "asc" }, { position: "asc" }],
  });

  let position = await getNextPosition(tx, tripId, ideasDay);
  for (const { id } of extraPlaces) {
    await tx.place.update({
      where: { id },
      data: { dayNumber: ideasDay, position },
    });
    position++;
  }

  await tx.booking.updateMany({
    where: extraDays,
    data: { dayNumber: wholeTrip },
  });
  await tx.photo.updateMany({
    where: extraDays,
    data: { dayNumber: noDay },
  });
  await tx.tripDay.deleteMany({ where: extraDays });
}
