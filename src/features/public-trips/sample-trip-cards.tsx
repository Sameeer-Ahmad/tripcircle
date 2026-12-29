import { PublicTripCard } from "@/features/public-trips/public-trip-card";
import { sampleTrips } from "@/features/public-trips/sample-trips";
import { getDayColor } from "@/lib/trip-days";
import { getSampleCover, getTripSummary } from "@/lib/trips";

export function SampleTripCards() {
  return (
    <ul className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,260px),1fr))] gap-5">
      {sampleTrips.map((trip, index) => (
        <li key={trip.id}>
          <PublicTripCard
            trip={{
              ...trip,
              cover: getSampleCover(trip.cover),
              summary: getTripSummary(
                trip.days.length,
                trip.days.flatMap(({ places }) => places).length,
              ),
            }}
            color={getDayColor(index + 1)}
          />
        </li>
      ))}
    </ul>
  );
}
