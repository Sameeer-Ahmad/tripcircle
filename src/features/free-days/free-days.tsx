"use client";

import { startTransition, useState } from "react";
import { Button } from "@/components/ui/button";
import { StubNumber } from "@/components/ui/stub-number";
import { Ticket } from "@/components/ui/ticket";
import { BestDates } from "@/features/free-days/best-dates";
import { saveFreeDays } from "@/features/free-days/free-day-actions";
import { MonthCalendar } from "@/features/free-days/month-calendar";
import { DayCountButtons } from "@/features/plan/day-count-buttons";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getDaysOf, type FreeDay } from "@/lib/free-days";
import { joinNames } from "@/lib/people";
import { canEditTrip } from "@/lib/roles";

const stubColor = "#0b6e61";

type FreeDaysProps = { savedDays: FreeDay[]; today: string };

export function FreeDays({ savedDays, today }: FreeDaysProps) {
  const { id, myId, friends, canEdit, startDate, dates } = useTripPlan();
  const { isSaving, save } = useSave();
  const [newDays, setNewDays] = useState<string[]>();
  const [isLooking, setIsLooking] = useState(false);

  if (!canEdit && !savedDays.length) return null;

  const planners = friends.filter(({ role }) => canEditTrip(role));
  const waitingFor = planners.filter(
    (friend) => !getDaysOf(savedDays, friend.id).length,
  );
  const myDays = newDays ?? getDaysOf(savedDays, myId);
  const freeDays = [
    ...savedDays.filter(({ userId }) => userId !== myId),
    ...myDays.map((day) => ({ userId: myId, day })),
  ];

  function toggleDay(day: string) {
    setNewDays(
      myDays.includes(day)
        ? myDays.filter((myDay) => myDay !== day)
        : [...myDays, day],
    );
  }

  function saveMyDays(days: string[]) {
    save(() => saveFreeDays(id, days), {
      onSaved: () =>
        startTransition(() =>
          setNewDays((latest) => (latest === days ? undefined : latest)),
        ),
    });
  }

  return (
    <section aria-label="When can everyone go?">
      <Ticket
        color={stubColor}
        stub={
          <StubNumber value={planners.length - waitingFor.length}>
            of {planners.length} answered
          </StubNumber>
        }
      >
        <h2 className="font-heading text-3xl leading-none font-extrabold">
          When can everyone go?
        </h2>
        {startDate && !isLooking ? (
          <div className="mt-2 grid justify-items-start gap-4">
            <p className="text-lg">Your dates: {dates}</p>
            <Button variant="outline" onClick={() => setIsLooking(true)}>
              Look for other dates
            </Button>
          </div>
        ) : (
          <div className="mt-2 grid gap-5">
            <p className="text-muted">
              {canEdit && "Tap every day you are free. "}
              {waitingFor.length > 0
                ? `Still waiting for ${joinNames(waitingFor.map(({ isMe, name }) => (isMe ? "you" : name)))}.`
                : "Everyone has answered."}
            </p>
            <MonthCalendar
              today={today}
              freeDays={freeDays}
              myDays={myDays}
              peopleCount={planners.length}
              onToggle={canEdit ? toggleDay : undefined}
            />
            {newDays && (
              <Button disabled={isSaving} onClick={() => saveMyDays(newDays)}>
                Save my days
              </Button>
            )}
            <BestDates
              freeDays={freeDays}
              planners={planners}
              onChosen={() => startTransition(() => setIsLooking(false))}
            />
            <DayCountButtons />
          </div>
        )}
      </Ticket>
    </section>
  );
}
