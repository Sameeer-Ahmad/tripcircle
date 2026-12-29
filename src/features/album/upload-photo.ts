import { addPhoto, startPhotoUpload } from "@/features/album/photo-actions";
import { readPhotoPlace } from "@/features/album/read-photo-place";
import { resizePhoto } from "@/features/album/resize-photo";
import { createClient } from "@/lib/supabase/browser";
import { connectionProblem } from "@/lib/text";

const cannotOpen = "One of them isn't a photo we can open.";

export async function uploadPhoto(tripId: string, file: File) {
  const smallPhoto = await resizePhoto(file).catch(() => null);
  if (!smallPhoto) return cannotOpen;

  const upload = await startPhotoUpload(tripId);
  if ("problem" in upload) return upload.problem;

  const { path, token } = upload;
  const { error } = await createClient()
    .storage.from("photos")
    .uploadToSignedUrl(path, token, smallPhoto, { contentType: "image/jpeg" });
  if (error) return connectionProblem;

  return addPhoto(tripId, { path, ...(await readPhotoPlace(file)) });
}
