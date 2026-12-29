"use client";

import { Button } from "@/components/ui/button";
import { CopyLink } from "@/components/ui/copy-link";
import { Dialog } from "@/components/ui/dialog";
import { setTripPublic } from "@/features/trips/trip-actions";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";

export function ShareDialog({ onClose }: { onClose: () => void }) {
  const { id, isPublic } = useTripPlan();
  const { isSaving, save } = useSave();

  return (
    <Dialog
      title={isPublic ? "This trip is public" : "Make this trip public?"}
      onClose={onClose}
    >
      <div className="grid grid-cols-1 gap-4 px-6 pt-1 pb-6">
        <p className="text-muted">
          Anyone with the link can see the days, places, notes and the photos
          you choose, and copy the plan. They never see your dates, names, votes
          or ideas for later.
        </p>
        {isPublic && <CopyLink path={`/public/${id}`} label="Copy link" />}
        {isPublic && (
          <a
            href={`/public/${id}`}
            target="_blank"
            className="mx-auto inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Open the public page
          </a>
        )}
        <Button
          variant={isPublic ? "outline" : "primary"}
          disabled={isSaving}
          onClick={() => save(() => setTripPublic(id, !isPublic))}
        >
          {isPublic ? "Make it private again" : "Yes, make it public"}
        </Button>
      </div>
    </Dialog>
  );
}
