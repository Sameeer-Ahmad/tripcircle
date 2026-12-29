import { PhotoStub } from "@/components/ui/photo-stub";
import { FriendAvatars } from "@/features/friends/friend-avatars";
import { PickDatesButton } from "@/features/trips/pick-dates-button";
import { TripMenu } from "@/features/trips/trip-menu";
import { TripName } from "@/features/trips/trip-name";
import type { TripCardInfo } from "@/features/trips/trip-queries";
import { TripTodos } from "@/features/trips/trip-todos";
import { formatCount } from "@/lib/text";
import { roleNames } from "@/lib/roles";
import { formatCountdown } from "@/lib/trips";

type TripCardProps = { trip: TripCardInfo; color: string };

export function TripCard({ trip, color }: TripCardProps) {
  const { daysToGo, placeCount, startDate } = trip;
  const isOwner = trip.role === "OWNER";

  return (
    <article className="ticket relative flex h-full min-h-60 rounded-3xl bg-white [--tear:7rem] sm:[--tear:9rem]">
      <PhotoStub src={trip.cover} sizes="400px" className="w-28 sm:w-36" />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-4 p-5">
        <div>
          <div className="flex items-start justify-between gap-2">
            <TripName trip={trip} className="pt-2 text-2xl" />
            {isOwner && <TripMenu trip={trip} />}
          </div>
          <p className="text-muted mt-1">
            {trip.dates}
            <span className="block">{formatCount(placeCount, "place")}</span>
          </p>
        </div>
        <TripTodos trip={trip} />
        <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
          {daysToGo !== undefined && (
            <p
              style={{ backgroundColor: color }}
              className="rounded-full px-4 py-1.5 font-bold text-white"
            >
              {formatCountdown(daysToGo)}
            </p>
          )}
          {isOwner && !startDate && (
            <PickDatesButton trip={trip} color={color} />
          )}
          <FriendAvatars friends={trip.friends} />
          <p className="text-muted text-sm">{roleNames[trip.role]}</p>
        </div>
      </div>
    </article>
  );
}
