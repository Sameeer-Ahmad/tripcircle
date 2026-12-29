"use client";

import type { GeoJSONSource, Map } from "maplibre-gl";
import { use, useEffect } from "react";
import { firstLabelLayer } from "@/features/map/map-style";
import type { DayRoute } from "@/features/plan/plan-queries";
import { useTripPlan } from "@/hooks/use-trip-plan";
import { useTripView } from "@/hooks/use-trip-view";
import { getDayColor } from "@/lib/trip-days";

const sourceId = "routes";

function toFeature({ dayNumber, stops, road }: DayRoute) {
  return {
    type: "Feature" as const,
    properties: { isRoad: road !== null, color: getDayColor(dayNumber) },
    geometry: {
      type: "LineString" as const,
      coordinates: road ? road.line : stops,
    },
  };
}

function addRouteLayers(map: Map) {
  map.addSource(sourceId, {
    type: "geojson",
    data: { type: "FeatureCollection", features: [] },
  });

  const layout = { "line-cap": "round", "line-join": "round" } as const;
  map.addLayer(
    {
      id: "route-road",
      type: "line",
      source: sourceId,
      filter: ["get", "isRoad"],
      layout,
      paint: { "line-color": "#ffffff", "line-width": 9 },
    },
    firstLabelLayer,
  );
  map.addLayer(
    {
      id: "route-color",
      type: "line",
      source: sourceId,
      filter: ["get", "isRoad"],
      layout,
      paint: {
        "line-color": ["get", "color"],
        "line-width": 5,
      },
    },
    firstLabelLayer,
  );
  map.addLayer(
    {
      id: "route-straight",
      type: "line",
      source: sourceId,
      filter: ["!", ["get", "isRoad"]],
      paint: {
        "line-color": ["get", "color"],
        "line-width": 2.5,
        "line-dasharray": [2, 2],
      },
    },
    firstLabelLayer,
  );
}

export function RouteLines({ map }: { map: Map }) {
  const { dayRoutes } = useTripPlan();
  const { selectedDay } = useTripView();
  const routes = use(dayRoutes);

  useEffect(() => {
    if (!map.getSource(sourceId)) addRouteLayers(map);

    const shownRoutes = routes.filter(
      ({ dayNumber, stops }) =>
        stops.length > 0 &&
        (selectedDay === undefined || selectedDay === dayNumber),
    );
    map.getSource<GeoJSONSource>(sourceId)?.setData({
      type: "FeatureCollection",
      features: shownRoutes.map(toFeature),
    });
  }, [map, routes, selectedDay]);

  return null;
}
