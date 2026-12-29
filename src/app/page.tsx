import type { Metadata } from "next";
import { Suspense } from "react";
import { HeaderLink } from "@/components/layout/header-link";
import { SiteHeader } from "@/components/layout/site-header";
import { AccountLink } from "@/features/auth/account-link";
import { FeatureList } from "@/features/home/feature-list";
import { FlightHero } from "@/features/home/flight-hero";
import { HomeFooter } from "@/features/home/home-footer";
import { HowItWorks } from "@/features/home/how-it-works";
import { LiveDemo } from "@/features/home/live-demo";
import { Questions } from "@/features/home/questions";
import { SampleTripList } from "@/features/home/sample-trip-list";

export const metadata: Metadata = {
  title: "TripCircle | Plan group trips with your friends",
  description:
    "A free trip planner for groups: one map, votes, tickets, packing lists and photos in one place.",
};

export default function HomePage() {
  return (
    <>
      <SiteHeader href="/" isOnPhoto>
        <nav aria-label="Pages" className="flex gap-5">
          <span className="hidden gap-5 lg:flex">
            <HeaderLink href="#how-it-works">How it works</HeaderLink>
            <HeaderLink href="#features">Features</HeaderLink>
            <HeaderLink href="#questions">Questions</HeaderLink>
          </span>
          <HeaderLink href="/explore">
            Explore<span className="hidden sm:inline">&nbsp;trips</span>
          </HeaderLink>
          <Suspense>
            <AccountLink />
          </Suspense>
        </nav>
      </SiteHeader>
      <main className="grid grid-cols-1 gap-24 pb-24 text-lg md:gap-32 md:pb-32">
        <FlightHero />
        <HowItWorks />
        <FeatureList />
        <LiveDemo />
        <SampleTripList />
        <Questions />
      </main>
      <HomeFooter />
    </>
  );
}
