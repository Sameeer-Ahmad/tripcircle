import Link from "next/link";
import type { TripCardInfo } from "@/features/trips/trip-queries";

export function TripTodos({ trip }: { trip: TripCardInfo }) {
  if (!trip.todos.length) return null;

  return (
    <ul aria-label="Still to do" className="flex flex-wrap gap-2">
      {trip.todos.map(({ path, text }) => (
        <li key={path}>
          <Link
            href={`/trips/${trip.id}/${path}`}
            className="bg-sun/45 hover:bg-sun relative z-1 inline-flex min-h-11 items-center rounded-full px-4 text-sm font-semibold"
          >
            {text}
          </Link>
        </li>
      ))}
    </ul>
  );
}
