import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { after } from "next/server";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { PhotoStub } from "@/components/ui/photo-stub";
import { Skeleton } from "@/components/ui/skeleton";
import { AccountLink } from "@/features/auth/account-link";
import { PublicHeader } from "@/features/auth/public-header";
import { addMissingPhotos } from "@/features/places/add-missing-photos";
import { getDayRoutes } from "@/features/plan/plan-queries";
import { TripProvider } from "@/features/plan/trip-provider";
import { TripStats } from "@/features/plan/trip-stats";
import { CopyBox } from "@/features/public-trips/copy-box";
import { PublicDay } from "@/features/public-trips/public-day";
import { PublicMap } from "@/features/public-trips/public-map";
import { PublicPhotos } from "@/features/public-trips/public-photos";
import { getPublicTrip } from "@/features/public-trips/public-queries";
import { getPlacesOfDay } from "@/lib/place-order";

type PublicPageProps = PageProps<"/public/[tripId]">;

export async function generateMetadata({
  params,
}: PublicPageProps): Promise<Metadata> {
  const { tripId } = await params;
  const trip = await getPublicTrip(tripId);
  if (!trip) return { title: "TripCircle" };

  const title = `${trip.plan.name} | TripCircle`;
  const description =
    trip.about ?? `${trip.summary}. See the plan on the map and copy it.`;
  return { title, description, openGraph: { title, description } };
}

export default function PublicPage({ params }: PublicPageProps) {
  return (
    <>
      <PublicHeader>
        <Suspense>
          <AccountLink />
        </Suspense>
      </PublicHeader>
      <Suspense fallback={<Skeleton className="mx-4 h-[80dvh] sm:mx-6" />}>
        <PublicTrip params={params} />
      </Suspense>
    </>
  );
}

async function PublicTrip({ params }: Pick<PublicPageProps, "params">) {
  const { tripId } = await params;
  const trip = await getPublicTrip(tripId);
  if (!trip) notFound();
  after(() => addMissingPhotos(tripId));

  const { plan, about, summary } = trip;

  return (
    <TripProvider plan={plan} dayRoutes={getDayRoutes(plan)}>
      <main className="mx-auto grid max-w-7xl grid-cols-1 gap-16 px-4 pt-4 pb-20 sm:px-6">
        <div className="grid grid-cols-1 gap-8">
          <PageHeader
            title={plan.name}
            description={
              about ?? `${summary}. Copy it and change it as you like.`
            }
          />
          <div className="ticket-down lg:ticket bg-action flex flex-col rounded-3xl [--tear:16rem] sm:[--tear:24rem] lg:flex-row lg:[--tear:calc(100%-24rem)]">
            <PhotoStub
              src={plan.cover}
              sizes="(min-width: 1024px) 860px, 100vw"
              priority
              className="h-64 sm:h-96 lg:h-108 lg:flex-1"
            />
            <div className="border-sun flex flex-col justify-center border-dashed p-6 text-white max-lg:border-t-3 lg:w-96 lg:border-l-3 lg:p-9">
              <CopyBox tripId={plan.id} />
            </div>
          </div>
        </div>
        <TripStats />
        <section className="grid grid-cols-1 gap-6">
          <h2 className="font-heading text-4xl leading-none font-extrabold md:text-5xl">
            Where you go
          </h2>
          <PublicMap />
        </section>
        <section className="grid grid-cols-1 gap-6">
          <h2 className="font-heading text-4xl leading-none font-extrabold md:text-5xl">
            What to do each day
          </h2>
          <ol className="grid grid-cols-1 gap-5">
            {plan.days.map((day) => (
              <PublicDay
                key={day.dayNumber}
                day={day}
                places={getPlacesOfDay(plan.places, day.dayNumber)}
              />
            ))}
          </ol>
        </section>
        <PublicPhotos tripId={plan.id} />
      </main>
    </TripProvider>
  );
}
