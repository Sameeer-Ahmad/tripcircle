import { SearchX } from "lucide-react";
import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { EmptyState } from "@/components/ui/empty-state";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountLink } from "@/features/auth/account-link";
import { PublicHeader } from "@/features/auth/public-header";
import { searchPublicTrips } from "@/features/explore/explore-queries";
import { maxSearchLength, SearchForm } from "@/features/explore/search-form";
import { PublicTripCard } from "@/features/public-trips/public-trip-card";
import { getDayColor } from "@/lib/trip-days";

export const metadata: Metadata = {
  title: "Explore trips | TripCircle",
  description: "Find a trip you like, copy it and change the dates.",
};

type ExplorePageProps = PageProps<"/explore">;

export default function ExplorePage({ searchParams }: ExplorePageProps) {
  return (
    <>
      <PublicHeader>
        <Suspense>
          <AccountLink />
        </Suspense>
      </PublicHeader>
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 pt-4 pb-20 sm:px-6">
        <PageHeader
          title="Explore trips"
          description="Find a trip you like, copy it and change the dates."
        />
        <Suspense fallback={<div className="h-12" />}>
          <TripSearch searchParams={searchParams} />
        </Suspense>
        <Suspense fallback={<Skeleton className="h-80" />}>
          <FoundTrips searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}

type SearchProps = Pick<ExplorePageProps, "searchParams">;

async function getSearchText({ searchParams }: SearchProps) {
  const { search } = await searchParams;
  return String(search ?? "").slice(0, maxSearchLength);
}

async function TripSearch(props: SearchProps) {
  const text = await getSearchText(props);
  return <SearchForm key={text} search={text} />;
}

async function FoundTrips(props: SearchProps) {
  const text = await getSearchText(props);
  const trips = await searchPublicTrips(text.trim());

  if (!trips.length)
    return (
      <EmptyState
        icon={SearchX}
        title="No trip found"
        description="Try the name of a city or a place."
      />
    );

  return (
    <ul className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,260px),1fr))] gap-5">
      {trips.map((trip, index) => (
        <li key={trip.id}>
          <PublicTripCard trip={trip} color={getDayColor(index + 1)} />
        </li>
      ))}
    </ul>
  );
}
