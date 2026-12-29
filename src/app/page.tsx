import Link from "next/link";
import { Suspense } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { SiteHeader } from "@/components/layout/site-header";
import { getButtonClass } from "@/components/ui/button";
import { AccountLink } from "@/features/auth/account-link";
import { cn } from "@/lib/cn";

export default function HomePage() {
  return (
    <>
      <SiteHeader href="/">
        <Suspense>
          <AccountLink />
        </Suspense>
      </SiteHeader>
      <main className="mx-auto max-w-7xl px-4 pt-16 pb-20 sm:px-6">
        <PageHeader
          title="Plan group trips with your friends"
          description="Put every place on one map, sort them into days, and decide together."
        />
        <Link href="/signup" className={cn(getButtonClass("dark"), "mt-8")}>
          Start a trip
        </Link>
      </main>
    </>
  );
}
