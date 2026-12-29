import type { ReactNode } from "react";
import { Ticket } from "@/components/ui/ticket";
import { getDayColor, ideasDay, type TripDayInfo } from "@/lib/trip-days";

type DayTicketProps = { day: TripDayInfo; children: ReactNode };

export function DayTicket({ day, children }: DayTicketProps) {
  return (
    <Ticket color={getDayColor(day.dayNumber)} stub={<DayStub day={day} />}>
      {children}
    </Ticket>
  );
}

function DayStub({ day: { dayNumber, date } }: Pick<DayTicketProps, "day">) {
  const numberClass =
    "font-heading text-5xl leading-none font-extrabold sm:text-7xl sm:leading-[0.9]";

  if (dayNumber === ideasDay)
    return (
      <span aria-hidden className={numberClass}>
        +
      </span>
    );
  if (!date)
    return (
      <p className="flex items-center gap-3 text-lg font-bold sm:flex-col sm:gap-0">
        Day <span className={numberClass}>{dayNumber}</span>
      </p>
    );

  const [weekday, dayOfMonth, month] = date.split(" ");
  return (
    <p className="flex items-center gap-3 text-lg font-bold sm:flex-col sm:gap-1">
      {weekday} <span className={numberClass}>{dayOfMonth}</span> {month}
    </p>
  );
}
