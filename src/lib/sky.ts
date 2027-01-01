import {
  Cloud,
  CloudDrizzle,
  CloudLightning,
  CloudRain,
  CloudSnow,
  CloudSun,
  Sun,
} from "lucide-react";

export const skies = {
  sunny: { label: "Sunny", icon: Sun },
  partlyCloudy: { label: "Partly cloudy", icon: CloudSun },
  cloudy: { label: "Cloudy", icon: Cloud },
  lightRain: { label: "Light rain", icon: CloudDrizzle },
  rain: { label: "Rain", icon: CloudRain },
  snow: { label: "Snow", icon: CloudSnow },
  storm: { label: "Thunderstorms", icon: CloudLightning },
};

export type Sky = keyof typeof skies;

const snowCodes = [71, 73, 75, 77, 85, 86];
const firstStormCode = 95;

type DayFacts = { code: number; rainInMm: number; sunShare: number };

export function getSky({ code, rainInMm, sunShare }: DayFacts): Sky {
  if (rainInMm >= 1) {
    if (snowCodes.includes(code)) return "snow";
    if (code >= firstStormCode) return "storm";
    return rainInMm < 5 ? "lightRain" : "rain";
  }
  if (sunShare >= 0.75) return "sunny";
  return sunShare >= 0.4 ? "partlyCloudy" : "cloudy";
}
