"use client";

import { Images } from "lucide-react";
import type { ReactNode } from "react";
import { Ticket } from "@/components/ui/ticket";
import { DayTicket } from "@/features/plan/day-ticket";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getPhotoDayName } from "@/lib/photos";
import { getDayColor } from "@/lib/trip-days";

type AlbumDayProps = { dayNumber: number; children: ReactNode };

export function AlbumDay({ dayNumber, children }: AlbumDayProps) {
  const { days } = useTripPlan();
  const day = days.find((day) => day.dayNumber === dayNumber);
  const content = (
    <>
      <h2 className="font-heading mb-3 text-3xl leading-none font-extrabold wrap-anywhere">
        {day?.title || getPhotoDayName(dayNumber)}
      </h2>
      {children}
    </>
  );

  if (day) return <DayTicket day={day}>{content}</DayTicket>;

  return (
    <Ticket
      color={getDayColor(dayNumber)}
      stub={<Images className="size-9 sm:size-14" aria-hidden />}
    >
      {content}
    </Ticket>
  );
}
