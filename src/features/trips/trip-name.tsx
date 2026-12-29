import Link from "next/link";
import type { TripCardInfo } from "@/features/trips/trip-queries";
import { cn } from "@/lib/cn";

type TripNameProps = { trip: TripCardInfo; className: string };

export function TripName({ trip, className }: TripNameProps) {
  return (
    <h2
      className={cn(
        "font-heading leading-none font-extrabold wrap-anywhere",
        className,
      )}
    >
      <Link href={`/trips/${trip.id}`} className="after:absolute after:inset-0">
        {trip.name}
      </Link>
    </h2>
  );
}
