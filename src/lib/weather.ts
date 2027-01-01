import { cacheLife } from "next/cache";
import { addDays, countDays, getToday, toDateInput } from "@/lib/dates";
import { getSky, type Sky } from "@/lib/sky";

const forecastUrl = "https://api.open-meteo.com/v1/forecast";
const pastUrl = "https://archive-api.open-meteo.com/v1/archive";
const maxWaitInMs = 5000;
const forecastDays = 14;
const maxDaysAhead = 350;

type Spot = { latitude: number; longitude: number };

export type Weather = {
  sky: Sky;
  low: number;
  high: number;
  isLastYear: boolean;
};

type WeatherResponse = {
  daily: {
    weather_code: number[];
    temperature_2m_min: number[];
    temperature_2m_max: number[];
    precipitation_sum: number[];
    sunshine_duration: number[];
    daylight_duration: number[];
  };
};

const dailyFacts = [
  "weather_code",
  "temperature_2m_min",
  "temperature_2m_max",
  "precipitation_sum",
  "sunshine_duration",
  "daylight_duration",
];

async function askWeather(
  latitude: string,
  longitude: string,
  date: string,
  isLastYear: boolean,
): Promise<Weather | undefined> {
  "use cache: remote";
  if (isLastYear) cacheLife("days");
  else cacheLife("hours");

  const query = new URLSearchParams({
    latitude,
    longitude,
    daily: dailyFacts.join(),
    timezone: "auto",
    start_date: date,
    end_date: date,
  });
  const response = await fetch(
    `${isLastYear ? pastUrl : forecastUrl}?${query}`,
    { signal: AbortSignal.timeout(maxWaitInMs) },
  );
  if (!response.ok) throw new Error(`Weather failed: ${response.status}`);

  const { daily }: WeatherResponse = await response.json();
  const isIncomplete = Object.values(daily).some(([fact]) => fact === null);
  if (isIncomplete) return undefined;

  return {
    sky: getSky({
      code: daily.weather_code[0],
      rainInMm: daily.precipitation_sum[0],
      sunShare: daily.sunshine_duration[0] / daily.daylight_duration[0],
    }),
    low: Math.round(daily.temperature_2m_min[0]),
    high: Math.round(daily.temperature_2m_max[0]),
    isLastYear,
  };
}

function getSameDayLastYear(date: Date) {
  const lastYear = new Date(date);
  lastYear.setUTCFullYear(date.getUTCFullYear() - 1);
  return lastYear;
}

export async function getWeather({ latitude, longitude }: Spot, date: Date) {
  const daysAhead = countDays(getToday(), date);
  if (daysAhead < 0 || daysAhead > maxDaysAhead) return undefined;

  const isLastYear = daysAhead > forecastDays;
  return askWeather(
    latitude.toFixed(2),
    longitude.toFixed(2),
    toDateInput(isLastYear ? getSameDayLastYear(date) : date),
    isLastYear,
  ).catch(() => undefined);
}

export function getDateOfDay(startDate: string, dayNumber: number) {
  return addDays(new Date(startDate), dayNumber - 1);
}
