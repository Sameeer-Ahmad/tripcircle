import { PlacePicture } from "@/features/places/place-picture";
import { DayTicket } from "@/features/plan/day-ticket";
import { DriveLeg } from "@/features/plan/drive-leg";
import { DriveText } from "@/features/plan/drive-text";
import type { Place } from "@/features/plan/plan-queries";
import { formatTime } from "@/lib/dates";
import { getDayColor, getDayName, type TripDayInfo } from "@/lib/trip-days";

type PublicDayProps = { day: TripDayInfo; places: Place[] };

export function PublicDay({ day, places }: PublicDayProps) {
  const { dayNumber, title } = day;

  return (
    <li>
      <DayTicket day={day}>
        <h3 className="font-heading text-3xl leading-none font-extrabold wrap-anywhere">
          {title || getDayName(dayNumber)}
        </h3>
        <p className="text-muted mt-2">
          <DriveText dayNumber={dayNumber} />
        </p>
        <ul className="mt-5 grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
          {places.map((place) => (
            <li
              key={place.id}
              className="grid grid-cols-1 content-start gap-3 md:last:odd:col-span-2 md:last:odd:grid-cols-2 md:last:odd:items-center md:last:odd:gap-6"
            >
              <PlacePicture
                place={place}
                size="large"
                className="aspect-4/3 w-full rounded-2xl"
              />
              <div>
                <div className="flex flex-wrap items-center gap-x-4">
                  {place.time && (
                    <p
                      style={{ color: getDayColor(dayNumber) }}
                      className="font-bold"
                    >
                      {formatTime(place.time)}
                    </p>
                  )}
                  <DriveLeg place={place} />
                </div>
                <p className="font-heading text-3xl leading-tight font-bold wrap-anywhere">
                  {place.name}
                </p>
                {place.address && (
                  <p className="text-muted wrap-anywhere">{place.address}</p>
                )}
                {place.note && (
                  <p className="mt-2 text-lg wrap-anywhere">{place.note}</p>
                )}
              </div>
            </li>
          ))}
          {!places.length && <li className="text-muted">A free day</li>}
        </ul>
      </DayTicket>
    </li>
  );
}
