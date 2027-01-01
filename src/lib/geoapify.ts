import { cacheLife } from "next/cache";
import { guessKind, type PlaceKind } from "@/lib/place-kinds";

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

type SearchResult = {
  place_id: string;
  name?: string;
  address_line1: string;
  address_line2: string;
  category?: string;
  lat: number;
  lon: number;
};

export function callGeoapify(
  path: string,
  options: Record<string, string>,
  body?: object,
) {
  const query = new URLSearchParams({
    ...options,
    apiKey: process.env.GEOAPIFY_API_KEY!,
  });
  return fetch(`${baseUrl}${path}?${query}`, {
    signal: AbortSignal.timeout(maxWaitInMs),
    ...(body && {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    }),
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
  "use cache: remote";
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
