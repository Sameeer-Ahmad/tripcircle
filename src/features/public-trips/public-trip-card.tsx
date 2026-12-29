import Link from "next/link";
import { PhotoStub } from "@/components/ui/photo-stub";

type PublicTripCardProps = {
  trip: {
    id: string;
    name: string;
    about: string | null;
    summary: string;
    cover: string;
  };
  color: string;
};

export function PublicTripCard({ trip, color }: PublicTripCardProps) {
  return (
    <Link
      href={`/public/${trip.id}`}
      className="block h-full rounded-3xl transition hover:-translate-y-1 motion-reduce:transition-none"
    >
      <span
        style={{ backgroundColor: color }}
        className="ticket-down flex h-full flex-col rounded-3xl text-white [--tear:15rem]"
      >
        <PhotoStub
          src={trip.cover}
          sizes="(min-width: 640px) 400px, 100vw"
          className="h-60"
        />
        <span className="border-sun flex flex-1 flex-col gap-3 border-t-3 border-dashed p-5">
          <span className="font-heading text-3xl leading-none font-extrabold wrap-anywhere">
            {trip.name}
          </span>
          {trip.about && <span>{trip.about}</span>}
          <span className="mt-auto font-bold">{trip.summary}</span>
        </span>
      </span>
    </Link>
  );
}
