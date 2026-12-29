"use client";

import {
  CalendarDays,
  Camera,
  Check,
  Lock,
  MapPin,
  Ticket,
  Vote,
} from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/cn";

const places = { name: "Places and notes", icon: MapPin };
const photos = { name: "Photos", icon: Camera };
const dates = { name: "Names and dates", icon: CalendarDays };
const votes = { name: "Votes and packing list", icon: Vote };
const papers = { name: "Bookings and papers", icon: Ticket };

const tripParts = [places, photos, dates, votes, papers];

const visitors = [
  {
    name: "A friend who helps plan",
    canSee: tripParts,
    summary: "Helpers see the whole trip, because they plan it with you.",
  },
  {
    name: "A friend who only looks",
    canSee: [places, photos, dates, votes],
    summary: "They follow the plan, but your tickets stay closed.",
  },
  {
    name: "Anyone, if you make it public",
    canSee: [places, photos],
    summary:
      "They see the plan, and only the photos you or your helpers choose.",
  },
  {
    name: "Somebody you didn't invite",
    canSee: [],
    summary: "They see nothing. But anyone who gets your invite link can join.",
  },
];

export function WhoSeesIt() {
  const [visitor, setVisitor] = useState(visitors[1]);

  return (
    <section className="bg-pine text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
        <div>
          <h2 className="font-heading text-4xl leading-none font-extrabold md:text-6xl">
            Who can see your trip?
          </h2>
          <p className="mt-5 max-w-md text-white/85">
            Choose a person and see what opens for them.
          </p>
          <div className="mt-7 grid justify-items-start gap-3">
            {visitors.map((option) => (
              <button
                key={option.name}
                type="button"
                aria-pressed={option === visitor}
                onClick={() => setVisitor(option)}
                className="aria-pressed:text-ink min-h-13 cursor-pointer rounded-full bg-white/12 px-6 py-3 text-left font-semibold hover:bg-white/20 aria-pressed:bg-white"
              >
                {option.name}
              </button>
            ))}
          </div>
        </div>
        <div className="text-ink rounded-3xl bg-white p-5 shadow-2xl">
          <p role="status" className="font-heading min-h-16 text-2xl font-bold">
            {visitor.summary}
          </p>
          <ul className="mt-4 grid gap-2.5">
            {tripParts.map((part) => (
              <TripPart
                key={part.name}
                part={part}
                isOpen={visitor.canSee.includes(part)}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

type TripPartProps = { part: (typeof tripParts)[number]; isOpen: boolean };

function TripPart({ part, isOpen }: TripPartProps) {
  const { name, icon: Icon } = part;
  const StateIcon = isOpen ? Check : Lock;

  return (
    <li
      className={cn(
        "border-line flex items-center gap-4 rounded-2xl border p-2.5 pr-4 transition-colors duration-300",
        !isOpen && "bg-panel text-muted",
      )}
    >
      <span
        aria-hidden
        className={cn(
          "bg-pine grid size-12 shrink-0 place-items-center rounded-xl text-white transition-colors duration-300",
          !isOpen && "bg-field",
        )}
      >
        <Icon className="size-6" />
      </span>
      <span className="font-heading min-w-0 flex-1 text-xl leading-tight font-bold">
        {name}
      </span>
      <span className="flex items-center gap-1.5 text-sm font-semibold">
        <StateIcon className="size-4" aria-hidden />
        {isOpen ? "Open" : "Locked"}
      </span>
    </li>
  );
}
