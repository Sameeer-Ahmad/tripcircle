import { createFilePath } from "@/lib/file-paths";
import { formatCount } from "@/lib/text";

export const maxPapersPerTrip = 20;

const maxPaperMegabytes = 5;
const maxPaperSize = maxPaperMegabytes * 1024 * 1024;

const paperEndings: Record<string, string> = {
  "application/pdf": "pdf",
  "image/jpeg": "jpg",
  "image/png": "png",
};

export const paperTypes = Object.keys(paperEndings);

export type PaperInfo = { type: string; size: number };

export function getPaperProblem({ type, size }: PaperInfo) {
  if (!paperTypes.includes(type)) return "Choose a PDF, JPG or PNG file.";
  if (size === 0) return "This file is empty.";
  if (size > maxPaperSize)
    return `This file is too big. It can be up to ${maxPaperMegabytes} MB.`;
}

export function createPaperPath(tripId: string, type: string) {
  return createFilePath(tripId, paperEndings[type]);
}

export const tooManyPapers = `A trip can have up to ${formatCount(maxPapersPerTrip, "paper")}. Delete one first.`;
