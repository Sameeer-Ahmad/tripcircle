import { useEffect, useState } from "react";
import type { DayRoute } from "@/features/plan/plan-queries";

export function useDayRoutes(newRoutes: Promise<DayRoute[]>) {
  const [dayRoutes, setDayRoutes] = useState<DayRoute[]>();

  useEffect(() => {
    let isOutdated = false;
    newRoutes.then(
      (routes) => {
        if (!isOutdated) setDayRoutes(routes);
      },
      () => {},
    );
    return () => {
      isOutdated = true;
    };
  }, [newRoutes]);

  return dayRoutes;
}
