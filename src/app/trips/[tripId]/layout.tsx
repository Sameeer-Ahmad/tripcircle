import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { SiteHeader } from "@/components/layout/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { FriendsBar } from "@/features/friends/friends-bar";
import { addMissingPhotos } from "@/features/places/add-missing-photos";
import {
  getDayRoutes,
  getTripPlan,
  getTripWeather,
} from "@/features/plan/plan-queries";
import { TripPanels } from "@/features/plan/trip-panels";
import { TripProvider } from "@/features/plan/trip-provider";

export const metadata: Metadata = { title: "Trip plan | TripCircle" };

type TripLayoutProps = LayoutProps<"/trips/[tripId]">;

export default function TripLayout(props: TripLayoutProps) {
  return (
    <div className="flex h-dvh flex-col">
      <Suspense fallback={<TripSkeleton />}>
        <Trip {...props} />
      </Suspense>
    </div>
  );
}

async function Trip({ params, children }: TripLayoutProps) {
  const { tripId } = await params;
  const plan = await getTripPlan(tripId);
  if (!plan) notFound();
  after(() => addMissingPhotos(tripId));

  return (
    <TripProvider
      key={plan.id}
      plan={plan}
      dayRoutes={getDayRoutes(plan)}
      weather={getTripWeather(plan)}
    >
      <SiteHeader href="/trips" isWide>
        <FriendsBar />
      </SiteHeader>
      <TripPanels>{children}</TripPanels>
    </TripProvider>
  );
}

function TripSkeleton() {
  return (
    <>
      <SiteHeader href="/trips" isWide />
      <Skeleton className="mx-4 mb-6 flex-1 sm:mx-6" />
    </>
  );
}
