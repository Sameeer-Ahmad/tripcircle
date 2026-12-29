import { useEffect, useState } from "react";
import type { FoundPlace } from "@/lib/geoapify";

const waitForTypingMs = 350;
const minTextLength = 3;
const tooManySearches = 429;

type SearchState = {
  text: string;
  places: FoundPlace[];
  problem?: string;
};

const searchIsOff = "The search isn't working right now.";
const searchLimitReached =
  "You've searched a lot today. Try again tomorrow, or put a pin on the map.";

function getProblem({ ok, status }: Response) {
  if (ok) return;
  return status === tooManySearches ? searchLimitReached : searchIsOff;
}

export function usePlaceSearch(text: string, near: string) {
  const [result, setResult] = useState<SearchState>();
  const searchText = text.trim();
  const isLongEnough = searchText.length >= minTextLength;

  useEffect(() => {
    if (!isLongEnough) return;
    const controller = new AbortController();

    async function search() {
      const query = new URLSearchParams({ text: searchText, near });
      try {
        const response = await fetch(`/api/places?${query}`, {
          signal: controller.signal,
        });
        const places: FoundPlace[] = await response.json();
        setResult({ text: searchText, places, problem: getProblem(response) });
      } catch {
        if (controller.signal.aborted) return;
        setResult({ text: searchText, places: [], problem: searchIsOff });
      }
    }

    const timer = setTimeout(search, waitForTypingMs);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchText, isLongEnough, near]);

  const isDone = isLongEnough && result?.text === searchText;

  return {
    places: isLongEnough ? (result?.places ?? []) : [],
    isSearching: isLongEnough && !isDone,
    hasNoResults: isDone && !result.problem && !result.places.length,
    problem: isDone ? result.problem : undefined,
  };
}
