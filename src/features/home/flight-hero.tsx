"use client";

import { Pause, Play } from "lucide-react";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getButtonClass } from "@/components/ui/button";
import { StartLink } from "@/features/auth/start-link";
import { flightDays, flightLength } from "@/features/home/demo-data";
import { FlightDays } from "@/features/home/flight-days";
import { manaliTrip } from "@/features/public-trips/sample-trips";

export function FlightHero() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [time, setTime] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  function play() {
    videoRef.current?.play().catch(() => {});
  }

  useEffect(() => {
    const wantsNoMotion = matchMedia("(prefers-reduced-motion: reduce)");
    if (!wantsNoMotion.matches) play();
  }, []);

  function togglePlaying() {
    if (isPlaying) videoRef.current?.pause();
    else play();
  }

  function goToDay(dayIndex: number) {
    const nextDay = flightDays[dayIndex + 1];
    const video = videoRef.current;
    if (!video) return;
    video.currentTime = video.paused
      ? (nextDay?.startsAt ?? flightLength) - 1
      : flightDays[dayIndex].startsAt;
  }

  return (
    <section className="bg-ink border-sun relative isolate flex min-h-dvh flex-col justify-end overflow-hidden border-b-3 border-dashed text-white">
      <video
        ref={videoRef}
        poster="/flight/start.jpg"
        muted
        loop
        playsInline
        preload="metadata"
        aria-label="A flight over the road from Delhi to Manali, day by day"
        onTimeUpdate={(event) => setTime(event.currentTarget.currentTime)}
        onPlaying={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="absolute inset-0 -z-20 size-full object-cover object-[55%_50%] lg:object-left"
      >
        <source
          src="/flight/delhi-to-manali-phone.mp4"
          media="(max-width: 640px) and (orientation: portrait)"
        />
        <source src="/flight/delhi-to-manali.mp4" />
      </video>
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/80 via-black/10 via-55% to-black/30" />
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-black/45 to-transparent to-65%" />
      <div className="mx-auto grid w-full max-w-7xl gap-10 px-4 pt-28 pb-6 sm:px-6">
        <div className="max-w-3xl">
          <h1 className="font-heading text-5xl leading-[0.95] font-extrabold sm:text-6xl lg:text-7xl">
            Plan group trips with your friends
          </h1>
          <p className="mt-5 max-w-xl text-lg sm:text-xl">
            TripCircle is a free trip planner for groups. Put every place on one
            map, vote on what to do, and keep tickets, packing lists and photos
            together.
          </p>
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <StartLink />
            <Link
              href={`/public/${manaliTrip.id}`}
              className={getButtonClass("light")}
            >
              See an example
            </Link>
            <p className="basis-full sm:basis-auto sm:pl-3">
              You only need an email address and a password.
            </p>
          </div>
        </div>
        <div>
          <p className="mb-3 font-bold">Example trip: Delhi to Manali by car</p>
          <div className="flex items-end gap-4">
            <FlightDays time={time} onSelect={goToDay} />
            <button
              type="button"
              onClick={togglePlaying}
              aria-label={isPlaying ? "Stop the flight" : "Play the flight"}
              className="grid size-11 shrink-0 cursor-pointer place-items-center rounded-full bg-white/15 hover:bg-white/25"
            >
              {isPlaying ? (
                <Pause className="size-5" aria-hidden />
              ) : (
                <Play className="size-5" aria-hidden />
              )}
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
