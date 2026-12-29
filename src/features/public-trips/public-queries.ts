import { z } from "zod";
import { planParts, toPlan, type TripPlan } from "@/features/plan/plan-queries";
import { db } from "@/lib/db";
import { ideasDay } from "@/lib/trip-days";
import { getTripSummary } from "@/lib/trips";

const noPeople = {
  daysToGo: undefined,
  myId: "",
  isOwner: false,
  canEdit: false,
  friends: [],
  invites: [],
  photos: [],
} satisfies Partial<TripPlan>;

export async function findPublicTrip(tripId: string) {
  if (!z.uuid().safeParse(tripId).success) return null;

  const trip = await db.trip.findUnique({
    where: { id: tripId, isPublic: true },
    include: planParts,
  });
  if (!trip) return null;

  const plannedPlaces = trip.places.filter(
    ({ dayNumber }) => dayNumber !== ideasDay,
  );
  return { ...trip, startDate: null, endDate: null, places: plannedPlaces };
}

export async function getPublicTrip(tripId: string) {
  const trip = await findPublicTrip(tripId);
  if (!trip) return null;

  return {
    plan: { ...toPlan(trip), ...noPeople },
    about: trip.about,
    summary: getTripSummary(trip.dayCount, trip.places.length),
  };
}
