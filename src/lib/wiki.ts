type WikiPage = {
  title: string;
  index?: number;
  pageimage?: string;
  coordinates?: { lat: number; lon: number }[];
  imageinfo?: WikiFile[];
};

export type WikiFile = {
  thumburl: string;
  descriptionurl: string;
  width: number;
  height: number;
  mime: string;
  extmetadata: Partial<
    Record<"Artist" | "LicenseShortName" | "LicenseUrl", { value: string }>
  >;
};

type WikiAnswer = {
  error?: { code: string };
  query?: { pages: WikiPage[] };
};

type WikiSite = "en.wikipedia.org" | "commons.wikimedia.org";

const longestAnswerMs = 5000;
const longestPauseInSeconds = 30;
const tooManyRequests = 429;

function getAppName() {
  const address = process.env.VERCEL_PROJECT_PRODUCTION_URL;
  return address ? `TripCircle/1.0 (https://${address})` : "trip-planner/1.0";
}

export async function askWiki(
  site: WikiSite,
  options: Record<string, string>,
  triesLeft = 2,
): Promise<WikiPage[]> {
  const query = new URLSearchParams({
    action: "query",
    format: "json",
    formatversion: "2",
    ...options,
  });
  const response = await fetch(`https://${site}/w/api.php?${query}`, {
    headers: { "User-Agent": getAppName() },
    signal: AbortSignal.timeout(longestAnswerMs),
  });
  if (response.status === tooManyRequests && triesLeft > 0) {
    const pause = Number(response.headers.get("retry-after"));
    await waitFor(Math.min(pause || 5, longestPauseInSeconds));
    return askWiki(site, options, triesLeft - 1);
  }
  if (!response.ok) throw new Error(`Photo search failed: ${response.status}`);

  const answer: WikiAnswer = await response.json();
  if (answer.error)
    throw new Error(`Photo search failed: ${answer.error.code}`);

  const pages = answer.query?.pages ?? [];
  return pages.toSorted((a, b) => (a.index ?? 0) - (b.index ?? 0));
}

function waitFor(seconds: number) {
  return new Promise((resolve) => setTimeout(resolve, seconds * 1000));
}
