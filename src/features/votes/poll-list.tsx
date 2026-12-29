"use client";

import { Plus, Vote } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { PollCard } from "@/features/votes/poll-card";
import { PollForm } from "@/features/votes/poll-form";
import type { Poll } from "@/features/votes/poll-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function PollList({ polls }: { polls: Poll[] }) {
  const { canEdit } = useTripPlan();
  const [isFormOpen, setIsFormOpen] = useState(false);

  const startButton = canEdit && (
    <Button
      variant="dark"
      className="justify-self-start"
      onClick={() => setIsFormOpen(true)}
    >
      <Plus className="size-5" aria-hidden />
      Start a vote
    </Button>
  );

  return (
    <div className="grid gap-5">
      <p className="text-lg">
        Can&apos;t agree? Ask everyone and see what most people want.
      </p>
      {polls.length > 0 ? (
        startButton
      ) : (
        <EmptyState
          icon={Vote}
          title="No votes yet"
          description="A good first question: “Where do we stay?”"
          action={startButton}
        />
      )}
      {polls.map((poll) => (
        <PollCard key={poll.id} poll={poll} />
      ))}
      {isFormOpen && <PollForm onClose={() => setIsFormOpen(false)} />}
    </div>
  );
}
