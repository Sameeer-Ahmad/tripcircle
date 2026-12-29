import { ExternalLink, FileText } from "lucide-react";
import { Ticket } from "@/components/ui/ticket";
import { getBookingKind } from "@/features/bookings/booking-kinds";
import { BookingMenu } from "@/features/bookings/booking-menu";
import type { Booking } from "@/features/bookings/booking-queries";

const linkClass =
  "bg-panel hover:bg-line inline-flex min-h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold";

export function BookingCard({ booking }: { booking: Booking }) {
  const { id, title, note, link, paper, addedBy } = booking;
  const { label, icon: Icon, color } = getBookingKind(booking.kind);

  return (
    <li>
      <Ticket
        color={color}
        stub={
          <>
            <Icon
              className="size-8 sm:size-12"
              strokeWidth={1.75}
              aria-hidden
            />
            <span className="leading-tight font-bold">{label}</span>
          </>
        }
      >
        <div className="flex items-start gap-2">
          <h3 className="font-heading min-w-0 flex-1 text-2xl leading-tight font-extrabold wrap-anywhere">
            {title}
          </h3>
          <div className="-mt-1.5 -mr-1.5">
            <BookingMenu booking={booking} />
          </div>
        </div>
        {note && <p className="mt-1 wrap-anywhere">{note}</p>}
        <p className="text-muted mt-1 text-sm">Added by {addedBy.name}</p>
        {(paper || link) && (
          <div className="mt-4 flex flex-wrap gap-2">
            {paper && (
              <a
                href={`/api/papers/${id}`}
                target="_blank"
                className={linkClass}
              >
                <FileText className="size-4" aria-hidden />
                Open the paper
              </a>
            )}
            {link && (
              <a
                href={link}
                target="_blank"
                rel="noreferrer"
                className={linkClass}
              >
                <ExternalLink className="size-4" aria-hidden />
                Open the link
              </a>
            )}
          </div>
        )}
      </Ticket>
    </li>
  );
}
