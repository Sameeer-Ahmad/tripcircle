"use server";

import { getEditProblem } from "@/features/trips/trip-access";
import {
  createUploadToken,
  hasSpaceForFiles,
  listFiles,
  noSpaceLeft,
} from "@/lib/files";
import {
  createPaperPath,
  getPaperProblem,
  maxPapersPerTrip,
  tooManyPapers,
  type PaperInfo,
} from "@/lib/papers";

export async function startPaperUpload(tripId: string, file: PaperInfo) {
  const problem = (await getEditProblem(tripId)) ?? getPaperProblem(file);
  if (problem) return { problem };

  const papers = await listFiles("papers", tripId);
  if (papers.length >= maxPapersPerTrip) return { problem: tooManyPapers };
  if (!(await hasSpaceForFiles())) return { problem: noSpaceLeft };

  const path = createPaperPath(tripId, file.type);
  return { path, token: await createUploadToken("papers", path) };
}
