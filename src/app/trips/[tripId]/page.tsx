import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { PlaceDialog } from "@/features/places/place-dialog";
import { DayCountButtons } from "@/features/plan/day-count-buttons";
import { DayFilter } from "@/features/plan/day-filter";
import { DayList } from "@/features/plan/day-list";
import { getTripPlan } from "@/features/plan/plan-queries";
import { TripCover } from "@/features/plan/trip-cover";
import { TripProvider } from "@/features/plan/trip-provider";

export const metadata: Metadata = { title: "Trip plan | TripCircle" };

type TripPageProps = PageProps<"/trips/[tripId]">;

export default function TripPage({ params }: TripPageProps) {
  return (
    <>
      <SiteHeader href="/trips" />
      <main className="mx-auto grid max-w-4xl grid-cols-1 gap-5 px-4 pt-4 pb-20 sm:px-6">
        <Suspense fallback={<Skeleton className="h-96" />}>
          <Trip params={params} />
        </Suspense>
      </main>
    </>
  );
}

async function Trip({ params }: Pick<TripPageProps, "params">) {
  const plan = await getTripPlan((await params).tripId);
  if (!plan) notFound();

  return (
    <TripProvider key={plan.id} plan={plan}>
      <TripCover />
      <DayFilter />
      <DayList />
      <DayCountButtons />
      <PlaceDialog />
    </TripProvider>
  );
}
