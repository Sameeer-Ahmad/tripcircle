"use client";

import { Pencil } from "lucide-react";
import { useState } from "react";
import { IconButton } from "@/components/ui/icon-button";
import { DayTitleForm } from "@/features/plan/day-title-form";
import { DriveText } from "@/features/plan/drive-text";
import { WeatherText } from "@/features/plan/weather-text";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getDayName, ideasDay, type TripDayInfo } from "@/lib/trip-days";

export function DayHeading({ day }: { day: TripDayInfo }) {
  const { canEdit } = useTripPlan();
  const [isEditing, setIsEditing] = useState(false);
  const { dayNumber, title } = day;
  const isIdeas = dayNumber === ideasDay;

  return (
    <div className="flex items-start gap-3">
      <div className="min-w-0 flex-1">
        <h2 className="font-heading text-3xl leading-none font-extrabold wrap-anywhere">
          {title || getDayName(dayNumber)}
        </h2>
        <p className="text-muted mt-1.5 flex flex-wrap gap-x-3 text-sm">
          {isIdeas && <span>Not planned yet</span>}
          {!isIdeas && title && <span>{getDayName(dayNumber)}</span>}
          {!isIdeas && <DriveText dayNumber={dayNumber} />}
          {!isIdeas && <WeatherText dayNumber={dayNumber} />}
        </p>
      </div>
      {canEdit && !isIdeas && (
        <IconButton
          label={`Change the title of day ${dayNumber}`}
          icon={Pencil}
          className="-mt-1.5 -mr-1.5"
          onClick={() => setIsEditing(true)}
        />
      )}
      {isEditing && (
        <DayTitleForm day={day} onClose={() => setIsEditing(false)} />
      )}
    </div>
  );
}
