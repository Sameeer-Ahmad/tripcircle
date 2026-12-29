"use client";

import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { TripForm } from "@/features/trips/trip-form";

export function NewTripTile() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <div className="border-ink relative flex h-full min-h-60 flex-col items-center justify-center rounded-3xl border-3 border-dashed p-5 text-center transition hover:bg-white/30">
        <Plus className="size-11" aria-hidden />
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="font-heading min-h-11 cursor-pointer text-2xl font-extrabold after:absolute after:inset-0"
        >
          Start a new trip
        </button>
        <p>
          or copy one from{" "}
          <Link
            href="/explore"
            className="relative z-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4"
          >
            Explore
          </Link>
        </p>
      </div>
      {isOpen && <TripForm onClose={() => setIsOpen(false)} />}
    </>
  );
}
