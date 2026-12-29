import { startPaperUpload } from "@/features/bookings/paper-actions";
import { createClient } from "@/lib/supabase/browser";
import { connectionProblem } from "@/lib/text";

export async function uploadPaper(tripId: string, file: File) {
  const { type, size } = file;
  const upload = await startPaperUpload(tripId, { type, size });
  if ("problem" in upload) return upload;

  const { path, token } = upload;
  const { error } = await createClient()
    .storage.from("papers")
    .uploadToSignedUrl(path, token, file, { contentType: type });
  if (error) return { problem: connectionProblem };
  return { path };
}
