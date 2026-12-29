"use server";

import { getEditProblem } from "@/features/trips/trip-access";
import {
  createUploadToken,
  deleteUnusedFiles,
  hasSpaceForFiles,
  noSpaceLeft,
} from "@/lib/files";
import { createPaperPath, getPaperProblem, type PaperInfo } from "@/lib/papers";

export async function startPaperUpload(tripId: string, file: PaperInfo) {
  const problem = (await getEditProblem(tripId)) ?? getPaperProblem(file);
  if (problem) return { problem };

  await deleteUnusedFiles();
  if (!(await hasSpaceForFiles())) return { problem: noSpaceLeft };

  const path = createPaperPath(tripId, file.type);
  return { path, token: await createUploadToken("papers", path) };
}
