export const changeEvent = "change";

export type TripNews = { userId: string; text: string };

export function getTripTopic(tripId: string) {
  return `trip:${tripId}`;
}
