"use client";

import { SelectField } from "@/components/ui/select-field";
import { TextField } from "@/components/ui/text-field";
import {
  bookingKindNames,
  getBookingKind,
  type BookingKind,
} from "@/features/bookings/booking-kinds";
import {
  maxBookingNoteLength,
  maxBookingTitleLength,
  type BookingDetails,
} from "@/features/bookings/booking-schema";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getBookingDay, wholeTrip } from "@/lib/trip-days";

type BookingFieldsProps = {
  details: BookingDetails;
  onChange: (newDetails: Partial<BookingDetails>) => void;
};

export function BookingFields({ details, onChange }: BookingFieldsProps) {
  const { days } = useTripPlan();
  const dayNumbers = [wholeTrip, ...days.map(({ dayNumber }) => dayNumber)];

  return (
    <>
      <TextField
        label="What did you book?"
        placeholder="Riverside cottage, 3 rooms"
        autoComplete="off"
        maxLength={maxBookingTitleLength}
        value={details.title}
        onChange={(event) => onChange({ title: event.target.value })}
      />
      <div className="grid grid-cols-2 gap-4">
        <SelectField
          label="What is it?"
          value={details.kind}
          onChange={(event) =>
            onChange({ kind: event.target.value as BookingKind })
          }
        >
          {bookingKindNames.map((kind) => (
            <option key={kind} value={kind}>
              {getBookingKind(kind).label}
            </option>
          ))}
        </SelectField>
        <SelectField
          label="Day"
          value={details.dayNumber}
          onChange={(event) =>
            onChange({ dayNumber: Number(event.target.value) })
          }
        >
          {dayNumbers.map((dayNumber) => (
            <option key={dayNumber} value={dayNumber}>
              {getBookingDay(dayNumber)}
            </option>
          ))}
        </SelectField>
      </div>
      <TextField
        label="Note"
        placeholder="Check in after 1 pm"
        autoComplete="off"
        maxLength={maxBookingNoteLength}
        value={details.note}
        onChange={(event) => onChange({ note: event.target.value })}
      />
      <TextField
        label="Link"
        placeholder="booking.com/..."
        inputMode="url"
        autoComplete="off"
        value={details.link}
        onChange={(event) => onChange({ link: event.target.value })}
      />
    </>
  );
}
