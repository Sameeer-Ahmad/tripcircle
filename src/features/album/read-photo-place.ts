import { load } from "exifreader";
import { readSpot, readTakenAt } from "@/lib/photos";

export async function readPhotoPlace(file: File) {
  try {
    const { gps, exif } = await load(file, { expanded: true });
    return {
      ...readSpot(gps?.Latitude, gps?.Longitude),
      takenAt: readTakenAt(exif?.DateTimeOriginal?.description),
    };
  } catch {
    return { ...readSpot(), takenAt: null };
  }
}
