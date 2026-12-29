"use client";

import { List, Map } from "lucide-react";
import type { ReactNode } from "react";
import { PhotoViewer } from "@/features/album/photo-viewer";
import { LazyTripMap } from "@/features/map/lazy-trip-map";
import { PlaceDialog } from "@/features/places/place-dialog";
import { TripCover } from "@/features/plan/trip-cover";
import { TripTabs } from "@/features/plan/trip-tabs";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { cn } from "@/lib/cn";

const screens = [
  { name: "list", label: "List", icon: List },
  { name: "map", label: "Map", icon: Map },
] as const;

export function TripPanels({ children }: { children: ReactNode }) {
  const { name } = useTripPlan();
  const { screen, setScreen } = useTripView();

  return (
    <main className="flex min-h-0 flex-1 flex-col lg:flex-row lg:pr-6 lg:pb-6">
      <div
        className={cn(
          "min-h-0 flex-1 scroll-pt-20 overflow-y-auto px-4 sm:px-6 lg:max-w-2xl",
          screen === "map" && "max-lg:hidden",
        )}
      >
        <TripCover />
        <TripTabs />
        <div className="grid grid-cols-1 content-start gap-5 pt-1 pb-6">
          {children}
        </div>
      </div>
      <div
        className={cn(
          "min-h-0 min-w-0 flex-1 overflow-clip rounded-3xl max-lg:mx-4",
          screen === "list" && "max-lg:hidden",
        )}
      >
        <h1 className="sr-only lg:hidden">{name}</h1>
        <LazyTripMap />
      </div>
      <nav
        aria-label="List or map"
        className="mx-4 my-3 grid grid-cols-2 gap-1 rounded-full bg-white p-1.5 lg:hidden"
      >
        {screens.map(({ name: screenName, label, icon: Icon }) => (
          <button
            key={screenName}
            type="button"
            aria-pressed={screen === screenName}
            onClick={() => setScreen(screenName)}
            className="aria-pressed:bg-ink flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-full font-semibold aria-pressed:text-white"
          >
            <Icon className="size-5" aria-hidden />
            {label}
          </button>
        ))}
      </nav>
      <PlaceDialog />
      <PhotoViewer />
    </main>
  );
}
