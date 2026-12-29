import { Luggage } from "lucide-react";
import { EmptyState } from "@/components/ui/empty-state";
import { NewTripTile } from "@/features/trips/new-trip-tile";
import { NextTripCard } from "@/features/trips/next-trip-card";
import { TripCard } from "@/features/trips/trip-card";
import { getMyTrips } from "@/features/trips/trip-queries";
import { getDayColor } from "@/lib/trip-days";

export async function TripList() {
  const { nextTrip, otherTrips } = await getMyTrips();

  if (!nextTrip && !otherTrips.length)
    return (
      <EmptyState
        icon={Luggage}
        title="No trips yet"
        description="Press “New trip” and give your first trip a name, or copy one of the trips below."
      />
    );

  return (
    <div className="grid grid-cols-1 gap-5">
      {nextTrip && <NextTripCard trip={nextTrip} />}
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,340px),1fr))] gap-5">
        {otherTrips.map((trip, index) => (
          <li key={trip.id}>
            <TripCard trip={trip} color={getDayColor(index + 2)} />
          </li>
        ))}
        <li>
          <NewTripTile />
        </li>
      </ul>
    </div>
  );
}
