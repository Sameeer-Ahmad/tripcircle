import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SiteHeader } from "@/components/layout/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOutButton } from "@/features/auth/log-out-button";
import { NewTripButton } from "@/features/trips/new-trip-button";
import { TripList } from "@/features/trips/trip-list";

export const metadata: Metadata = { title: "My trips | TripCircle" };

export default function MyTripsPage() {
  return (
    <>
      <SiteHeader href="/trips">
        <LogOutButton />
      </SiteHeader>
      <main className="mx-auto flex max-w-7xl flex-col gap-8 px-4 pt-4 pb-20 sm:px-6">
        <PageHeader
          title="Where to next?"
          description="All your trips in one place. Open one to plan it."
        >
          <NewTripButton />
        </PageHeader>
        <Suspense fallback={<Skeleton className="h-80" />}>
          <TripList />
        </Suspense>
      </main>
    </>
  );
}
