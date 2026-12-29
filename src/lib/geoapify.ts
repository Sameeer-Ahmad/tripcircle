import { cacheLife } from "next/cache";
import { guessKind, type PlaceKind } from "@/lib/place-kinds";
import { simplifyLine, type Drive, type Point } from "@/lib/route-line";

const baseUrl = "https://api.geoapify.com/v1";
const maxResults = 6;
const maxWaitInMs = 5000;

export type FoundPlace = {
  name: string;
  address: string;
  kind: PlaceKind;
  latitude: number;
  longitude: number;
};

export type Route = Drive & { line: Point[]; legs: Drive[] };

type SearchResult = {
  place_id: string;
  name?: string;
  address_line1: string;
  address_line2: string;
  category?: string;
  lat: number;
  lon: number;
};

type FoundDrive = { distance: number; time: number };

type RouteResponse = {
  features: {
    properties: FoundDrive & { legs: FoundDrive[] };
    geometry: { coordinates: Point[][] };
  }[];
};

function callGeoapify(path: string, options: Record<string, string>) {
  const query = new URLSearchParams({
    ...options,
    apiKey: process.env.GEOAPIFY_API_KEY!,
  });
  return fetch(`${baseUrl}${path}?${query}`, {
    signal: AbortSignal.timeout(maxWaitInMs),
  });
}

function getName(result: SearchResult) {
  return result.name ?? result.address_line1;
}

async function findPlaces(path: string, text: string, near: string) {
  const response = await callGeoapify(path, {
    text,
    bias: near ? `proximity:${near}|countrycode:in` : "countrycode:in",
    limit: String(maxResults),
    format: "json",
  });
  if (!response.ok) throw new Error(`Place search failed: ${response.status}`);

  const { results }: { results: SearchResult[] } = await response.json();
  return results;
}

export async function searchPlaces(
  text: string,
  near: string,
): Promise<FoundPlace[]> {
  "use cache";
  cacheLife("days");

  const [suggestions, matches] = await Promise.all([
    findPlaces("/geocode/autocomplete", text, near),
    findPlaces("/geocode/search", text, near),
  ]);
  const results = putBestNamesFirst([...suggestions, ...matches], text);

  return results.slice(0, maxResults).map((result) => ({
    name: getName(result),
    address: result.address_line2,
    kind: guessKind(getName(result), result.category),
    latitude: result.lat,
    longitude: result.lon,
  }));
}

function putBestNamesFirst(results: SearchResult[], text: string) {
  const words = text.toLowerCase().split(/\s+/);

  function getMatch(result: SearchResult) {
    const name = getName(result).toLowerCase();
    if (name === text.toLowerCase()) return 2;
    return words.every((word) => name.includes(word)) ? 1 : 0;
  }

  const differentPlaces = new Map(
    results.map((result) => [result.place_id, result]),
  );
  return [...differentPlaces.values()].toSorted(
    (a, b) => getMatch(b) - getMatch(a),
  );
}

function toDrive({ distance, time }: FoundDrive): Drive {
  return {
    kilometres: Math.round(distance / 1000),
    minutes: Math.round(time / 60),
  };
}

export async function getRoute(stops: Point[]): Promise<Route | null> {
  "use cache";
  cacheLife("days");

  const response = await callGeoapify("/routing", {
    waypoints: stops.map(([lon, lat]) => `${lat},${lon}`).join("|"),
    mode: "drive",
  });
  if (response.status === 400) return null;
  if (!response.ok) throw new Error(`Route failed: ${response.status}`);

  const { features }: RouteResponse = await response.json();
  const { properties, geometry } = features[0];

  return {
    ...toDrive(properties),
    legs: properties.legs.map(toDrive),
    line: simplifyLine(geometry.coordinates.flat(), properties.distance / 1000),
  };
}
