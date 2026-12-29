import { Bed, FileText, Ticket, TrainFront } from "lucide-react";

const bookingKinds = {
  hotel: { label: "Place to stay", icon: Bed, color: "#5b4bb0" },
  travel: { label: "Travel", icon: TrainFront, color: "#0f5f99" },
  ticket: { label: "Ticket", icon: Ticket, color: "#c04a1d" },
  other: { label: "Something else", icon: FileText, color: "#5f6672" },
};

export type BookingKind = keyof typeof bookingKinds;

export const bookingKindNames = Object.keys(bookingKinds) as BookingKind[];

export function getBookingKind(kind: string) {
  return bookingKinds[kind as BookingKind] ?? bookingKinds.other;
}
