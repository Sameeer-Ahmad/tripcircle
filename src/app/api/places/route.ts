import type { NextRequest } from "next/server";
import { getUserId } from "@/features/auth/session";
import { countSearch } from "@/features/places/search-limit";
import { searchPlaces } from "@/lib/geoapify";

const minTextLength = 3;
const maxTextLength = 100;
const nearPattern = /^-?\d{1,3}(\.\d)?,-?\d{1,2}(\.\d)?$/;

export async function GET(request: NextRequest) {
  const userId = await getUserId();

  const text = request.nextUrl.searchParams.get("text")?.trim() ?? "";
  const near = request.nextUrl.searchParams.get("near") ?? "";
  if (text.length < minTextLength || text.length > maxTextLength)
    return Response.json([], { status: 400 });

  const { canSearch } = await countSearch(userId);
  if (!canSearch) return Response.json([], { status: 429 });

  try {
    const places = await searchPlaces(
      text.toLowerCase(),
      nearPattern.test(near) ? near : "",
    );
    return Response.json(places);
  } catch (error) {
    console.error(error);
    return Response.json([], { status: 502 });
  }
}
