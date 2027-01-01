import type { Metadata } from "next";
import Link from "next/link";
import { PageHeader } from "@/components/layout/page-header";
import { getButtonClass } from "@/components/ui/button";
import { PhotoStub } from "@/components/ui/photo-stub";
import { PublicHeader } from "@/features/auth/public-header";
import { SavedThings } from "@/features/privacy/saved-things";
import { WhoSeesIt } from "@/features/privacy/who-sees-it";

export const metadata: Metadata = { title: "Privacy | TripCircle" };

const services = [
  {
    name: "Supabase",
    job: "Keeps your login, trips, photos and papers. It can see your internet address.",
  },
  {
    name: "Vercel",
    job: "Sends you the pages and saves your changes. It can see your internet address. It keeps the places you search for and the roads and weather of a day for up to a week, without your name.",
  },
  {
    name: "Gmail",
    job: "Sends the email when you forget your password, so it gets your email address.",
  },
  {
    name: "Geoapify",
    job: "Finds places and roads. It gets the words you search for and the stops of a day, but not your name.",
  },
  {
    name: "Open-Meteo",
    job: "Knows the weather. It gets the spot of the first place of a day and the date, but not your name.",
  },
  {
    name: "Wikipedia",
    job: "Has photos of places. It gets the name and the spot of a place you add from the search, but not your name. The photos go straight to your browser, so it can see your internet address.",
  },
  {
    name: "OpenFreeMap and Amazon",
    job: "Send the map to your browser, so they can see your internet address.",
  },
];

export default function PrivacyPage() {
  return (
    <>
      <PublicHeader />
      <main className="text-lg">
        <div className="mx-auto max-w-7xl px-4 pt-4 pb-12 sm:px-6">
          <PageHeader
            title="Privacy"
            description="Your trip is for your friends. No ads, and nothing is sold."
          />
        </div>
        <WhoSeesIt />
        <div className="grid gap-20 py-20 md:gap-24 md:py-24">
          <SavedThings />
          <section className="mx-auto w-full max-w-7xl px-4 sm:px-6">
            <h2 className="font-heading text-4xl leading-none font-extrabold md:text-6xl">
              Who helps us
            </h2>
            <dl className="mt-10 grid gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
              {services.map(({ name, job }) => (
                <div key={name} className="border-ink border-t-2 pt-4">
                  <dt className="font-heading text-2xl font-bold">{name}</dt>
                  <dd className="mt-2">{job}</dd>
                </div>
              ))}
            </dl>
          </section>
          <section className="mx-auto w-full max-w-7xl px-4 sm:px-6">
            <div className="ticket-down lg:ticket flex flex-col rounded-3xl bg-white [--tear:16rem] lg:flex-row lg:[--tear:30rem]">
              <PhotoStub
                src="/photos/covers/snow.jpg"
                sizes="(min-width: 1024px) 750px, 100vw"
                className="h-64 lg:h-auto lg:w-120"
              />
              <div className="flex flex-1 flex-col items-start gap-6 p-6 sm:p-10">
                <h2 className="font-heading text-4xl leading-none font-extrabold md:text-6xl">
                  Delete it whenever you want
                </h2>
                <p>
                  &quot;Delete my account&quot; removes your login, your name,
                  your own trips, and your photos, bookings and answers in other
                  trips. Places, packing items and votes you started in a
                  friend&apos;s trip stay there, without your name. Live
                  messages like &quot;Asha added a place&quot; are deleted after
                  a few days.
                </p>
                <Link href="/profile" className={getButtonClass()}>
                  Go to my profile
                </Link>
              </div>
            </div>
          </section>
        </div>
      </main>
    </>
  );
}
