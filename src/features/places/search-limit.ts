import { db } from "@/lib/db";

export const maxSearchesPerDay = 200;

export async function countSearch(userId: string, count = 1) {
  const [person] = await db.$queryRaw<{ searchCount: number }[]>`
    UPDATE "Person"
    SET
      "searchCount" =
        CASE WHEN "searchDay" = CURRENT_DATE THEN "searchCount" ELSE 0 END
        + ${count},
      "searchDay" = CURRENT_DATE
    WHERE id = ${userId}::uuid
    RETURNING "searchCount"
  `;
  return { canSearch: person?.searchCount <= maxSearchesPerDay };
}
