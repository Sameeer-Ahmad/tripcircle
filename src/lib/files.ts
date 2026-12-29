import { db } from "@/lib/db";
import { createAdminClient } from "@/lib/supabase/admin";

type Bucket = "papers" | "photos";

const maxListedFiles = 1000;
const secondsToOpen = 60;
const maxTotalMegabytes = 900;

export const noSpaceLeft =
  "TripCircle has no space left for new files. Please try again later.";

function openBucket(bucket: Bucket) {
  return createAdminClient().storage.from(bucket);
}

export async function listFiles(bucket: Bucket, tripId: string) {
  const { data, error } = await openBucket(bucket).list(tripId, {
    limit: maxListedFiles,
  });
  if (error) throw error;
  return data.map(({ name }) => `${tripId}/${name}`);
}

export async function hasSpaceForFiles() {
  const [{ megabytes }] = await db.$queryRaw<{ megabytes: number }[]>`
    SELECT COALESCE(SUM((metadata->>'size')::float8), 0) / 1048576 AS megabytes
    FROM storage.objects
  `;
  return megabytes < maxTotalMegabytes;
}

export async function createUploadToken(bucket: Bucket, path: string) {
  const { data, error } = await openBucket(bucket).createSignedUploadUrl(path);
  if (error) throw error;
  return data.token;
}

export async function sendFile(
  bucket: Bucket,
  path: string | null,
  secondsToKeep = 0,
) {
  if (!path) return new Response("You can't open this file.", { status: 404 });

  const { data, error } = await openBucket(bucket).createSignedUrl(
    path,
    secondsToKeep + secondsToOpen,
  );
  if (error) throw error;

  const cacheControl = secondsToKeep
    ? `private, max-age=${secondsToKeep}`
    : "no-store";
  return new Response(null, {
    status: 302,
    headers: {
      Location: data.signedUrl,
      "Cache-Control": cacheControl,
      Vary: "Cookie",
    },
  });
}

export async function deleteFiles(bucket: Bucket, paths: string[]) {
  if (!paths.length) return;
  const { error } = await openBucket(bucket).remove(paths);
  if (error) throw error;
}

export async function deleteUnusedFiles() {
  const files = await db.$queryRaw<{ bucket: Bucket; path: string }[]>`
    SELECT file.bucket_id AS bucket, file.name AS path
    FROM storage.objects AS file
    WHERE file.bucket_id IN ('papers', 'photos')
      AND file.created_at < now() - INTERVAL '1 day'
      AND NOT EXISTS (SELECT 1 FROM "Booking" WHERE paper = file.name)
      AND NOT EXISTS (SELECT 1 FROM "Photo" WHERE path = file.name)
    LIMIT ${maxListedFiles}
  `;
  for (const bucket of ["papers", "photos"] as const)
    await deleteFiles(
      bucket,
      files.filter((file) => file.bucket === bucket).map(({ path }) => path),
    );
}

export async function deleteTripFiles(tripId: string) {
  await deleteFiles("papers", await listFiles("papers", tripId));
  await deleteFiles("photos", await listFiles("photos", tripId));
}
