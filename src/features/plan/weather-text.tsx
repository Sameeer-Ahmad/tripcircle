"use client";

import { useTripPlan } from "@/hooks/use-trip-plan";
import { skies } from "@/lib/sky";

export function WeatherText({ dayNumber }: { dayNumber: number }) {
  const { weather } = useTripPlan();
  const dayWeather = weather?.[dayNumber - 1];
  if (!dayWeather) return null;

  const { sky, low, high, isLastYear } = dayWeather;
  const { label, icon: Icon } = skies[sky];

  return (
    <span className="inline-flex items-center gap-1.5">
      <Icon className="size-4 shrink-0" aria-hidden />
      <span>
        {isLastYear ? `Last year: ${label.toLowerCase()}` : label}, {low}° to{" "}
        {high}°
      </span>
    </span>
  );
}
