import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { TripCover } from "@/features/trips/trip-cover";
import { getTrip } from "@/features/trips/trip-queries";

export const metadata: Metadata = { title: "Trip plan | TripCircle" };

type TripPageProps = PageProps<"/trips/[tripId]">;

export default function TripPage({ params }: TripPageProps) {
  return (
    <>
      <SiteHeader href="/trips" />
      <main className="mx-auto max-w-7xl px-4 pt-4 pb-20 sm:px-6">
        <Suspense fallback={<Skeleton className="h-44" />}>
          <Trip params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function Trip({ params }: Pick<TripPageProps, "params">) {
  const trip = await getTrip((await params).tripId);
  if (!trip) notFound();
  return <TripCover trip={trip} />;
}
