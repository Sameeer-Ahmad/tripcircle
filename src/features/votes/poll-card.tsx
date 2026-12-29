"use client";

import { StubNumber } from "@/components/ui/stub-number";
import { Ticket } from "@/components/ui/ticket";
import { PollMenu } from "@/features/votes/poll-menu";
import { PollOption } from "@/features/votes/poll-option";
import type { Poll } from "@/features/votes/poll-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getPollResult } from "@/lib/polls";

const openColor = "#4a3fb5";
const closedColor = "#565b7d";

export function PollCard({ poll }: { poll: Poll }) {
  const { friends, canEdit } = useTripPlan();
  const { question, isClosed } = poll;

  const options = poll.options.map((option) => {
    const voters = friends.filter((friend) =>
      poll.votes.some(
        (vote) => vote.userId === friend.id && vote.optionId === option.id,
      ),
    );
    return { ...option, voters, voteCount: voters.length };
  });
  const voteCount = options.reduce((sum, option) => sum + option.voteCount, 0);

  return (
    <section aria-label={question}>
      <Ticket
        color={isClosed ? closedColor : openColor}
        stub={
          <StubNumber value={voteCount}>
            {voteCount === 1 ? "vote" : "votes"}
          </StubNumber>
        }
      >
        <div className="flex items-start justify-between gap-2">
          <div className="min-w-0">
            <h2 className="font-heading text-3xl leading-none font-extrabold wrap-anywhere">
              {question}
            </h2>
            <p role="status" className="text-muted mt-1.5 wrap-anywhere">
              {isClosed && "Closed. "}
              {getPollResult(options, isClosed)}
            </p>
          </div>
          {canEdit && <PollMenu poll={poll} />}
        </div>
        <ul className="mt-4 grid gap-2">
          {options.map((option) => (
            <li key={option.id}>
              <PollOption
                poll={poll}
                option={option}
                share={option.voteCount / Math.max(voteCount, 1)}
              />
            </li>
          ))}
        </ul>
      </Ticket>
    </section>
  );
}
