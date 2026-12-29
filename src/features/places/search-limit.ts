import { db } from "@/lib/db";

export const maxSearchesPerDay = 200;

export async function countSearch(userId: string) {
  const [person] = await db.$queryRaw<{ searchCount: number }[]>`
    UPDATE "Person"
    SET
      "searchCount" =
        CASE WHEN "searchDay" = CURRENT_DATE THEN "searchCount" + 1 ELSE 1 END,
      "searchDay" = CURRENT_DATE
    WHERE id = ${userId}::uuid
    RETURNING "searchCount"
  `;
  return { canSearch: person?.searchCount <= maxSearchesPerDay };
}
