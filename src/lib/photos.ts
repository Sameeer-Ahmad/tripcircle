import { countDays, toDateInput } from "@/lib/dates";
import { getDayName } from "@/lib/trip-days";

const oldestPhotoYear = 1900;

export const noDay = 0;
export const maxPhotosPerTrip = 100;
export const photoTypes = "image/jpeg,image/png,image/webp";

export function readTakenAt(cameraDate = "") {
  const [day, time] = cameraDate.split(" ");
  const takenAt = new Date(`${day.replaceAll(":", "-")}T${time}Z`);
  const isRealDate = takenAt.getUTCFullYear() >= oldestPhotoYear;
  return isRealDate ? takenAt.toISOString() : null;
}

export function readSpot(latitude?: number, longitude?: number) {
  const isOnEarth =
    latitude &&
    longitude &&
    Math.abs(latitude) <= 90 &&
    Math.abs(longitude) <= 180;
  return isOnEarth
    ? { latitude, longitude }
    : { latitude: null, longitude: null };
}

type TripDates = { startDate: Date | null; dayCount: number };

export function getPhotoDay(
  takenAt: Date | null,
  { startDate, dayCount }: TripDates,
) {
  if (!takenAt || !startDate) return noDay;
  const dayTaken = new Date(toDateInput(takenAt));
  const dayNumber = countDays(startDate, dayTaken) + 1;
  return dayNumber >= 1 && dayNumber <= dayCount ? dayNumber : noDay;
}

export function getPhotoDayName(dayNumber: number) {
  return dayNumber === noDay ? "No day" : getDayName(dayNumber);
}

type MaybeSpot = { latitude: number | null; longitude: number | null };

export function isOnMap<Photo extends MaybeSpot>(
  photo: Photo,
): photo is Photo & { latitude: number; longitude: number } {
  return photo.latitude !== null && photo.longitude !== null;
}
