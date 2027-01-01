"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";

export function WeatherCredit() {
  const { weather } = useTripPlan();
  if (!weather?.some(Boolean)) return null;

  return (
    <a
      href="https://open-meteo.com/"
      target="_blank"
      rel="noreferrer"
      className="inline-flex min-h-11 items-center justify-self-start text-sm underline underline-offset-4"
    >
      Weather data by Open-Meteo.com
    </a>
  );
}
