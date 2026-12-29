import { joinNames } from "@/lib/people";

type CountedOption = { text: string; voteCount: number };

export function getPollResult(options: CountedOption[], isClosed: boolean) {
  const mostVotes = Math.max(...options.map(({ voteCount }) => voteCount));
  if (mostVotes === 0) return isClosed ? "Nobody voted." : "No votes yet.";

  const leaders = options.filter(({ voteCount }) => voteCount === mostVotes);
  const names = joinNames(leaders.map(({ text }) => text));
  if (leaders.length > 1) return `It's a tie: ${names}.`;
  return isClosed ? `${names} won.` : `${names} is in front.`;
}
