"use client";

import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { useTripPlan } from "@/hooks/use-trip-plan";

const tabs = [
  { label: "Plan", segment: null, path: "" },
  { label: "Votes", segment: "votes", path: "/votes" },
  { label: "Bookings", segment: "bookings", path: "/bookings" },
  { label: "Packing", segment: "packing", path: "/packing" },
  { label: "Album", segment: "album", path: "/album" },
];

export function TripTabs() {
  const { id, canEdit } = useTripPlan();
  const openSegment = useSelectedLayoutSegment();
  const myTabs = tabs.filter(
    ({ segment }) => canEdit || segment !== "bookings",
  );

  return (
    <nav
      aria-label="Parts of the trip"
      className="bg-sun sticky top-0 z-10 flex gap-1 py-3 sm:gap-2"
    >
      {myTabs.map(({ label, segment, path }) => (
        <Link
          key={label}
          href={`/trips/${id}${path}`}
          aria-current={openSegment === segment ? "page" : undefined}
          className="aria-[current=page]:bg-ink flex min-h-12 flex-auto items-center justify-center rounded-2xl bg-white/55 px-1 font-bold hover:bg-white aria-[current=page]:text-white max-sm:text-sm"
        >
          {label}
        </Link>
      ))}
    </nav>
  );
}
