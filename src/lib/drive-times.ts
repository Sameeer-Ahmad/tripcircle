import { cacheLife } from "next/cache";
import type { DriveTimes } from "@/lib/best-order";
import { callGeoapify } from "@/lib/geoapify";
import { getDistanceInKm, type Point } from "@/lib/route-line";

const guessedMinutesPerKm = 2;

type MatrixResponse = { sources_to_targets: { time: number | null }[][] };

async function askDriveTimes(stops: Point[]) {
  "use cache: remote";
  cacheLife("days");

  const places = stops.map((location) => ({ location }));
  const response = await callGeoapify(
    "/routematrix",
    {},
    { mode: "drive", sources: places, targets: places },
  );
  if (!response.ok) throw new Error(`Times failed: ${response.status}`);

  const { sources_to_targets }: MatrixResponse = await response.json();
  return sources_to_targets.map((row) =>
    row.map(({ time }) => time && time / 60),
  );
}

export function guessDriveTimes(stops: Point[]): DriveTimes {
  return stops.map((from) =>
    stops.map((to) => getDistanceInKm(from, to) * guessedMinutesPerKm),
  );
}

export async function getDriveTimes(stops: Point[]): Promise<DriveTimes> {
  const guesses = guessDriveTimes(stops);
  const times = await askDriveTimes(stops).catch(() => undefined);
  if (!times) return guesses;

  return guesses.map((row, from) =>
    row.map((guess, to) => times[from][to] ?? guess),
  );
}
