"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import {
  addMonths,
  formatMonth,
  formatShortDate,
  listMonthDays,
  toDateInput,
} from "@/lib/dates";
import { maxMonthsAhead, type FreeDay } from "@/lib/free-days";

const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

type MonthCalendarProps = {
  today: string;
  freeDays: FreeDay[];
  myDays: string[];
  peopleCount: number;
  onToggle?: (day: string) => void;
};

export function MonthCalendar({
  today,
  freeDays,
  myDays,
  peopleCount,
  onToggle,
}: MonthCalendarProps) {
  const firstMonth = addMonths(new Date(today), 0);
  const lastMonth = addMonths(firstMonth, maxMonthsAhead - 1);
  const [month, setMonth] = useState(() =>
    addMonths(new Date(freeDays[0]?.day ?? today), 0),
  );
  const { emptyCells, days } = listMonthDays(month);

  return (
    <div>
      <div className="flex items-center justify-between">
        <IconButton
          label="Month before"
          icon={ChevronLeft}
          disabled={month <= firstMonth}
          className="disabled:invisible"
          onClick={() => setMonth(addMonths(month, -1))}
        />
        <h3 aria-live="polite" className="font-heading text-xl font-bold">
          {formatMonth(month)}
        </h3>
        <IconButton
          label="Next month"
          icon={ChevronRight}
          disabled={month >= lastMonth}
          className="disabled:invisible"
          onClick={() => setMonth(addMonths(month, 1))}
        />
      </div>
      <div className="mt-2 grid grid-cols-7 gap-1">
        {weekdays.map((weekday) => (
          <span
            key={weekday}
            aria-hidden
            className="text-muted text-center text-sm font-semibold"
          >
            {weekday}
          </span>
        ))}
        {days.map((date, index) => {
          const day = toDateInput(date);
          const freeCount = freeDays.filter((free) => free.day === day).length;
          const [weekday, dayOfMonth, monthName] =
            formatShortDate(date).split(" ");

          return (
            <button
              key={day}
              type="button"
              aria-pressed={myDays.includes(day)}
              disabled={!onToggle || day < today}
              onClick={() => onToggle?.(day)}
              style={{ gridColumnStart: index ? undefined : emptyCells + 1 }}
              className="enabled:hover:border-ink aria-pressed:border-ink border-line relative isolate grid h-13 place-content-center overflow-hidden rounded-xl border-2 bg-white text-center leading-tight font-bold enabled:cursor-pointer"
            >
              <span
                aria-hidden
                style={{ opacity: freeCount / peopleCount }}
                className="bg-sun absolute inset-0 -z-10"
              />
              <span className={day < today ? "text-field" : undefined}>
                <span className="sr-only">{weekday} </span>
                {dayOfMonth}
                <span className="sr-only"> {monthName}</span>
              </span>
              {freeCount > 0 && (
                <span className="text-xs font-semibold">{freeCount} free</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
