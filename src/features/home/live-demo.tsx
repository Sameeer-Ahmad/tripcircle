"use client";

import { useState } from "react";
import { demoFriends } from "@/features/home/demo-data";
import { Avatar } from "@/features/friends/friend-avatars";
import { PlacePicture } from "@/features/places/place-picture";
import { DayTicket } from "@/features/plan/day-ticket";
import { cn } from "@/lib/cn";

const [riya, aman] = demoFriends;
const solang = {
  name: "Solang Valley",
  kind: "snow",
  photo: { url: "/photos/places/solang-valley.jpg" },
};
const sissu = {
  name: "Sissu",
  kind: "nature",
  photo: { url: "/photos/places/sissu.jpg" },
};
const jogini = {
  name: "Jogini Falls",
  kind: "nature",
  photo: { url: "/photos/places/jogini-falls.jpg" },
};
const rowHeight = 92;

export function LiveDemo() {
  const [helpers, setHelpers] = useState<string[]>([]);
  const isSissuFirst = helpers.includes(riya.name);
  const hasJogini = helpers.includes(aman.name);
  const rows = [
    { place: solang, position: isSissuFirst ? 1 : 0 },
    { place: sissu, position: isSissuFirst ? 0 : 1, friend: riya },
    { place: jogini, position: 2, friend: aman, isHidden: !hasJogini },
  ];

  const placeNames = rows
    .filter(({ isHidden }) => !isHidden)
    .sort((one, other) => one.position - other.position)
    .map(({ place }) => place.name);

  function toggleHelper(name: string) {
    setHelpers(
      helpers.includes(name)
        ? helpers.filter((helper) => helper !== name)
        : [...helpers, name],
    );
  }

  return (
    <section className="bg-pine text-white">
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-4 py-20 sm:px-6 md:grid-cols-2 md:py-28">
        <div>
          <h2 className="font-heading text-4xl leading-none font-extrabold md:text-6xl">
            See changes while they happen
          </h2>
          <p className="mt-4 max-w-md text-lg text-pretty text-white/85 md:text-xl">
            Everyone plans on their own phone, at the same time. Try it: choose
            a friend and watch the plan change on your screen.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            {demoFriends.map((friend) => (
              <button
                key={friend.name}
                type="button"
                aria-pressed={helpers.includes(friend.name)}
                onClick={() => toggleHelper(friend.name)}
                className="aria-pressed:text-ink flex min-h-14 cursor-pointer items-center gap-3 rounded-full bg-white/12 py-2 pr-6 pl-3 text-left hover:bg-white/20 aria-pressed:bg-white"
              >
                <Avatar friend={friend} isOnline />
                <span className="leading-tight">
                  <span className="block text-sm">{friend.name}</span>
                  <span className="block font-semibold">{friend.action}</span>
                </span>
              </button>
            ))}
          </div>
        </div>
        <div className="text-ink">
          <DayTicket day={{ dayNumber: 3, title: "Snow day", date: "" }}>
            <p className="font-heading text-3xl font-extrabold">Snow day</p>
            <p role="status" className="sr-only">
              {`The plan now: ${placeNames.join(", ")}`}
            </p>
            <ul className="relative mt-4" style={{ height: rowHeight * 3 }}>
              <li
                aria-hidden
                style={{ translate: `0 ${rowHeight * 2}px` }}
                className="border-line text-muted absolute inset-x-0 grid h-20.5 place-items-center rounded-2xl border-2 border-dashed text-base"
              >
                Room for one more
              </li>
              {rows.map(({ place, position, friend, isHidden }) => {
                const isChanged = friend && helpers.includes(friend.name);

                return (
                  <li
                    key={place.name}
                    aria-hidden={isHidden}
                    style={{ translate: `0 ${position * rowHeight}px` }}
                    className={cn(
                      "border-line absolute inset-x-0 flex items-center gap-4 rounded-2xl border bg-white p-2 transition duration-500 motion-reduce:transition-none",
                      isHidden && "opacity-0",
                    )}
                  >
                    <PlacePicture
                      place={place}
                      className="h-16 w-22 rounded-xl"
                    />
                    <span className="font-heading text-xl font-bold">
                      {place.name}
                    </span>
                    {isChanged && (
                      <span
                        style={{ backgroundColor: friend.color }}
                        className="mr-2 ml-auto rounded-full px-3 py-1 text-sm font-semibold text-white"
                      >
                        {friend.name}
                      </span>
                    )}
                  </li>
                );
              })}
            </ul>
          </DayTicket>
        </div>
      </div>
    </section>
  );
}
