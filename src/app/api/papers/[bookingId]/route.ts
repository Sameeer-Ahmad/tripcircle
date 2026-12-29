import type { NextRequest } from "next/server";
import { z } from "zod";
import { getUserId } from "@/features/auth/session";
import { findPaper } from "@/features/bookings/booking-queries";
import { sendFile } from "@/lib/files";

type PaperContext = RouteContext<"/api/papers/[bookingId]">;

export async function GET(_request: NextRequest, { params }: PaperContext) {
  await getUserId();

  const { bookingId } = await params;
  const isCorrectId = z.uuid().safeParse(bookingId).success;
  const paper = isCorrectId ? await findPaper(bookingId) : null;
  return sendFile("papers", paper);
}
