import { PhotoStub } from "@/components/ui/photo-stub";
import { TripPeople } from "@/features/friends/trip-people";
import { TripMenu } from "@/features/trips/trip-menu";
import { TripName } from "@/features/trips/trip-name";
import type { TripCardInfo } from "@/features/trips/trip-queries";
import { TripTodos } from "@/features/trips/trip-todos";
import { roleNames } from "@/lib/roles";

export function NextTripCard({ trip }: { trip: TripCardInfo }) {
  return (
    <article className="ticket-down lg:ticket relative flex flex-col rounded-3xl bg-white [--tear:calc(100%-13rem)] lg:min-h-88 lg:flex-row lg:[--tear:calc(100%-17rem)]">
      <PhotoStub
        src={trip.cover}
        sizes="(min-width: 1024px) 700px, 100vw"
        priority
        className="h-52 sm:h-72 lg:h-auto lg:w-104"
      />
      <div className="flex min-w-0 flex-1 flex-col justify-between gap-6 p-6 sm:p-8">
        <div>
          <div className="flex min-h-11 items-center justify-between gap-3">
            <p className="text-action font-bold">Your next trip</p>
            {trip.role === "OWNER" && <TripMenu trip={trip} />}
          </div>
          <TripName trip={trip} className="text-4xl sm:text-5xl xl:text-6xl" />
        </div>
        <dl className="flex flex-wrap gap-x-8 gap-y-4">
          <Fact label="Leave" value={trip.leaves} />
          <Fact label="Days" value={trip.dayCount} />
          <Fact label="Places" value={trip.placeCount} />
          <Fact label="You are" value={roleNames[trip.role]} />
        </dl>
        <TripPeople friends={trip.friends} />
        <TripTodos trip={trip} />
      </div>
      <DaysToGo daysToGo={trip.daysToGo} />
    </article>
  );
}

function Fact({ label, value }: { label: string; value: string | number }) {
  return (
    <div>
      <dt className="text-muted text-sm">{label}</dt>
      <dd className="font-heading text-2xl leading-tight font-bold whitespace-nowrap">
        {value}
      </dd>
    </div>
  );
}

function DaysToGo({ daysToGo }: Pick<TripCardInfo, "daysToGo">) {
  return (
    <div className="bg-action border-sun flex h-52 shrink-0 flex-col items-center justify-center border-dashed p-4 text-center text-white max-lg:border-t-3 lg:h-auto lg:w-68 lg:border-l-3">
      <p className="text-xl font-bold">
        <span className="font-heading block text-7xl leading-none font-extrabold lg:text-[7.5rem] lg:leading-[0.85]">
          {daysToGo || "Now"}
        </span>
        {daysToGo === 0 && "your trip is on"}
        {daysToGo === 1 && "day to go"}
        {Number(daysToGo) > 1 && "days to go"}
      </p>
      <span className="text-ink mt-5 inline-flex min-h-12 items-center rounded-full bg-white px-6 font-bold">
        Open the trip
      </span>
    </div>
  );
}
