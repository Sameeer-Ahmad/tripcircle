import { db } from "@/lib/db";
import { createAdminClient } from "@/lib/supabase/admin";

type Bucket = "papers";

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

export async function sendFile(bucket: Bucket, path: string | null) {
  if (!path) return new Response("You can't open this file.", { status: 404 });

  const { data, error } = await openBucket(bucket).createSignedUrl(
    path,
    secondsToOpen,
  );
  if (error) throw error;

  return new Response(null, {
    status: 302,
    headers: { Location: data.signedUrl, "Cache-Control": "no-store" },
  });
}

export async function deleteFiles(bucket: Bucket, paths: string[]) {
  if (!paths.length) return;
  const { error } = await openBucket(bucket).remove(paths);
  if (error) throw error;
}

export async function deleteUnusedFiles() {
  const papers = await db.$queryRaw<{ name: string }[]>`
    SELECT name FROM storage.objects
    WHERE bucket_id = 'papers'
      AND created_at < now() - INTERVAL '1 day'
      AND NOT EXISTS (SELECT 1 FROM "Booking" WHERE paper = name)
    LIMIT ${maxListedFiles}
  `;
  await deleteFiles(
    "papers",
    papers.map(({ name }) => name),
  );
}

export async function deleteTripFiles(tripId: string) {
  await deleteFiles("papers", await listFiles("papers", tripId));
}
