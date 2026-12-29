"use client";

import dynamic from "next/dynamic";
import { Skeleton } from "@/components/ui/skeleton";
import { MapProblem } from "@/features/map/map-problem";

export const LazyTripMap = dynamic(
  () => import("@/features/map/trip-map").catch(() => MapProblem),
  {
    ssr: false,
    loading: () => <Skeleton className="h-full rounded-none" />,
  },
);
