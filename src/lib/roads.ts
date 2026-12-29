import { cacheLife } from "next/cache";
import { callGeoapify } from "@/lib/geoapify";
import { simplifyLine, type Drive, type Point } from "@/lib/route-line";

export type Road = Drive & { line: Point[] };

type RouteResponse = {
  features: {
    properties: { legs: { distance: number; time: number }[] };
    geometry: { coordinates: Point[][] };
  }[];
};

async function findRoads(stops: Point[]): Promise<Road[] | null> {
  "use cache: remote";
  cacheLife("days");

  const response = await callGeoapify("/routing", {
    waypoints: stops.map(([lon, lat]) => `${lat},${lon}`).join("|"),
    mode: "drive",
  });
  if (response.status === 400) return null;
  if (!response.ok) throw new Error(`Route failed: ${response.status}`);

  const { features }: RouteResponse = await response.json();
  const { properties, geometry } = features[0];

  return properties.legs.map(({ distance, time }, index) => ({
    kilometres: distance / 1000,
    minutes: time / 60,
    line: simplifyLine(geometry.coordinates[index]),
  }));
}

export async function getRoads(stops: Point[]): Promise<(Road | null)[]> {
  const roads = await findRoads(stops);
  if (roads) return roads;
  if (stops.length === 2) return [null];

  return Promise.all(
    stops.slice(1).map(async (stop, index) => {
      const road = await findRoads([stops[index], stop]);
      return road && road[0];
    }),
  );
}
