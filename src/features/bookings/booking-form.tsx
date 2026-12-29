"use client";

import { useState, type SubmitEvent } from "react";
import { Button } from "@/components/ui/button";
import { CancelButton, Dialog, DialogForm } from "@/components/ui/dialog";
import { FileField } from "@/components/ui/file-field";
import { FormMessage } from "@/components/ui/form-message";
import { addBooking, updateBooking } from "@/features/bookings/booking-actions";
import { BookingFields } from "@/features/bookings/booking-fields";
import type { BookingKind } from "@/features/bookings/booking-kinds";
import type { Booking } from "@/features/bookings/booking-queries";
import {
  bookingSchema,
  type BookingDetails,
} from "@/features/bookings/booking-schema";
import { uploadPaper } from "@/features/bookings/upload-paper";
import { useSave } from "@/hooks/use-save";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { getPaperProblem, paperTypes } from "@/lib/papers";
import { formatFileSize } from "@/lib/text";
import { wholeTrip } from "@/lib/trip-days";

const emptyBooking: BookingDetails = {
  title: "",
  kind: "hotel",
  dayNumber: wholeTrip,
  note: "",
  link: "",
  paper: null,
};

type BookingFormProps = { booking?: Booking; onClose: () => void };

export function BookingForm({ booking, onClose }: BookingFormProps) {
  const { id: tripId } = useTripPlan();
  const { isSaving, save } = useSave();
  const [details, setDetails] = useState<BookingDetails>(() =>
    booking
      ? { ...booking, kind: booking.kind as BookingKind, paper: undefined }
      : emptyBooking,
  );
  const [file, setFile] = useState<File>();
  const [problem, setProblem] = useState("");
  const fileProblem = file && getPaperProblem(file);

  function change(newDetails: Partial<BookingDetails>) {
    setDetails({ ...details, ...newDetails });
  }

  function getChosenPaper() {
    if (file)
      return {
        name: file.name,
        note: formatFileSize(file.size),
        removeLabel: "Remove this file",
      };
    if (booking?.paper && details.paper === undefined)
      return {
        name: "Your paper is saved",
        note: "Choose another one to replace it",
        removeLabel: "Remove the saved paper",
      };
  }

  function removePaper() {
    if (file) setFile(undefined);
    else change({ paper: null });
  }

  async function saveBooking() {
    const checked = bookingSchema.safeParse(details);
    if (!checked.success) return checked.error.issues[0].message;
    if (fileProblem) return fileProblem;

    const upload = file
      ? await uploadPaper(tripId, file)
      : { path: details.paper };
    if ("problem" in upload) return upload.problem;

    const newDetails = { ...details, paper: upload.path };
    if (booking) return updateBooking(tripId, booking.id, newDetails);
    return addBooking(tripId, newDetails);
  }

  function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem("");
    save(saveBooking, { onSaved: onClose, onProblem: setProblem });
  }

  return (
    <Dialog
      title={booking ? "Change booking" : "Add a booking"}
      onClose={onClose}
    >
      <DialogForm
        onSubmit={handleSubmit}
        footer={
          <>
            <CancelButton />
            <Button type="submit" disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
          </>
        }
      >
        {problem && <FormMessage>{problem}</FormMessage>}
        <BookingFields details={details} onChange={change} />
        <FileField
          label="Paper"
          hint="A PDF or a photo, up to 5 MB"
          error={fileProblem}
          accept={paperTypes.join()}
          chosen={getChosenPaper()}
          onChoose={setFile}
          onRemove={removePaper}
        />
      </DialogForm>
    </Dialog>
  );
}
