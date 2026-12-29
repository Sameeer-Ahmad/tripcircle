import type { NextRequest } from "next/server";
import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { findPhotoPath } from "@/features/album/photo-queries";
import { sendFile } from "@/lib/files";

type PhotoContext = RouteContext<"/api/photos/[photoId]">;

const secondsToKeep = 5 * 60;

export async function GET(_request: NextRequest, { params }: PhotoContext) {
  await getUserId();

  const { photoId } = await params;
  const isCorrectId = z.uuid().safeParse(photoId).success;
  const path = isCorrectId ? await findPhotoPath(photoId) : null;
  return sendFile("photos", path, secondsToKeep);
}
