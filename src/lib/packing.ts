export type PackingInfo = { broughtById: string | null; tickedIds: string[] };

export function isPacked(
  { broughtById, tickedIds }: PackingInfo,
  everyoneIds: string[],
) {
  const bringerIds = broughtById ? [broughtById] : everyoneIds;
  return bringerIds.every((id) => tickedIds.includes(id));
}

export function getPackingProgress(readyCount: number, itemCount: number) {
  if (!itemCount) return "Nothing to pack yet";
  if (readyCount === itemCount) return "Everything is ready";
  return `${readyCount} of ${itemCount} things are ready`;
}
