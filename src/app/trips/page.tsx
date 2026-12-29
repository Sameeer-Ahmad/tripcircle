import type { Metadata } from "next";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SiteHeader } from "@/components/layout/site-header";
import { Skeleton } from "@/components/ui/skeleton";
import { LogOutButton } from "@/features/auth/log-out-button";
import { getMe } from "@/features/auth/session";

export const metadata: Metadata = { title: "My trips | TripCircle" };

export default function MyTripsPage() {
  return (
    <>
      <SiteHeader href="/trips">
        <LogOutButton />
      </SiteHeader>
      <main className="mx-auto max-w-7xl px-4 pt-4 pb-20 sm:px-6">
        <Suspense fallback={<Skeleton className="h-40" />}>
          <Welcome />
        </Suspense>
      </main>
    </>
  );
}

async function Welcome() {
  const { name } = await getMe();
  return (
    <PageHeader title={`Hello, ${name}`} description="You have no trips yet." />
  );
}
