"use client";

import { Check } from "lucide-react";
import { FriendAvatars } from "@/features/friends/friend-avatars";
import type { Friend } from "@/features/friends/friend-list";
import { PlacePicture } from "@/features/places/place-picture";
import { castVote } from "@/features/votes/poll-actions";
import type { Poll } from "@/features/votes/poll-queries";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { cn } from "@/lib/cn";
import { joinNames } from "@/lib/people";
import { formatCount } from "@/lib/text";

type PollOptionProps = {
  poll: Poll;
  option: Poll["options"][number] & { voters: Friend[] };
  share: number;
};

export function PollOption({ poll, option, share }: PollOptionProps) {
  const { id, places, canEdit } = useTripPlan();
  const { isSaving, save } = useSave();
  const { text, voters } = option;
  const place = places.find(({ name }) => name === text);
  const isMyVote = voters.some(({ isMe }) => isMe);
  const names = joinNames(
    voters.map(({ name, isMe }) => (isMe ? "you" : name)),
  );

  return (
    <button
      type="button"
      aria-pressed={isMyVote}
      disabled={!canEdit || poll.isClosed || isSaving}
      onClick={() => save(() => castVote(id, poll.id, option.id))}
      className="border-line enabled:hover:border-ink aria-pressed:border-ink relative isolate flex min-h-18 w-full items-center gap-3.5 overflow-hidden rounded-xl border-2 bg-white py-2 pr-4 pl-3 text-left enabled:cursor-pointer"
    >
      <span
        aria-hidden
        style={{ scale: `${share} 1` }}
        className={cn(
          "bg-sun/30 absolute inset-0 -z-10 origin-left transition-[scale] duration-500 motion-reduce:transition-none",
          isMyVote && "bg-sun/70",
        )}
      />
      <span
        className={cn(
          "border-field grid size-6 shrink-0 place-items-center rounded-full border-2 bg-white",
          isMyVote && "border-ink bg-ink text-white",
        )}
      >
        {isMyVote && <Check className="size-4" strokeWidth={3} aria-hidden />}
      </span>
      {place && (
        <PlacePicture kind={place.kind} className="h-14 w-18 rounded-lg" />
      )}
      <span className="min-w-0 flex-1">
        <span className="font-heading block text-lg leading-tight font-bold wrap-anywhere">
          {text}
        </span>
        <span className="text-muted block text-sm">
          {formatCount(voters.length, "vote")}
          {voters.length > 0 && `: ${names}`}
        </span>
      </span>
      <span className="max-sm:hidden">
        <FriendAvatars friends={voters} />
      </span>
    </button>
  );
}
