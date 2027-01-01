"use client";

import { Button } from "@/components/ui/button";
import type { Friend } from "@/features/friends/friend-list";
import { FriendAvatars } from "@/features/friends/friend-avatars";
import { updateTrip } from "@/features/trips/trip-actions";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { formatShortDate } from "@/lib/dates";
import { findBestDates, type FreeDay } from "@/lib/free-days";
import { joinNames } from "@/lib/people";
import { formatCount } from "@/lib/text";

type BestDatesProps = {
  freeDays: FreeDay[];
  planners: Friend[];
  onChosen: () => void;
};

function formatRange(startDate: string, endDate: string) {
  const firstDay = formatShortDate(new Date(startDate));
  if (startDate === endDate) return firstDay;
  return `${firstDay} to ${formatShortDate(new Date(endDate))}`;
}

export function BestDates({ freeDays, planners, onChosen }: BestDatesProps) {
  const { id, name, days, isOwner } = useTripPlan();
  const { isSaving, save } = useSave();
  const tripLength = formatCount(days.length, "day");
  const bestDates = findBestDates(freeDays, days.length);

  return (
    <div className="grid gap-3">
      <h3 className="font-heading text-xl font-bold">
        Best dates for {tripLength}
      </h3>
      {!bestDates.length && (
        <p className="text-muted">
          Nobody is free for {tripLength} in a row yet.
        </p>
      )}
      <ul className="grid gap-2">
        {bestDates.map(({ startDate, endDate, freeIds }) => {
          const range = formatRange(startDate, endDate);
          const free = planners.filter(({ id }) => freeIds.includes(id));
          const missing = planners.filter(({ id }) => !freeIds.includes(id));

          return (
            <li
              key={startDate}
              className="border-line flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border-2 py-2 pr-2 pl-4"
            >
              <span className="min-w-44 flex-1">
                <span className="font-heading block text-lg leading-tight font-bold">
                  {range}
                </span>
                <span className="text-muted block text-sm wrap-anywhere">
                  {missing.length
                    ? `${free.length} of ${planners.length} are free. Missing: ${joinNames(missing.map(({ name }) => name))}`
                    : "Everyone is free"}
                </span>
              </span>
              <FriendAvatars friends={free} />
              {isOwner && (
                <Button
                  variant="dark"
                  aria-label={`Choose ${range}`}
                  disabled={isSaving}
                  onClick={() =>
                    save(() => updateTrip(id, { name, startDate, endDate }), {
                      onSaved: onChosen,
                    })
                  }
                >
                  Choose
                </Button>
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
