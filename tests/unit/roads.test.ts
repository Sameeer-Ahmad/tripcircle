import type { Point } from "@/lib/route-line";
import { getRoads } from "@/lib/roads";

jest.mock("next/cache", () => ({ cacheLife: jest.fn() }));

const leh: Point = [77, 34];
const stupa: Point = [77, 35];
const lake: Point = [78, 33];

const fetchRoad = jest.fn();
globalThis.fetch = fetchRoad;

function answerWith(roadCount: number) {
  const legs = Array(roadCount).fill({ distance: 4000, time: 600 });
  const coordinates = legs.map(() => [leh, stupa]);
  const features = [{ properties: { legs }, geometry: { coordinates } }];
  return { ok: true, status: 200, json: async () => ({ features }) };
}

function mockRoads(statusWithLake: number) {
  fetchRoad.mockImplementation(async (address: string) => {
    const waypoints = new URL(address).searchParams.get("waypoints")!;
    if (waypoints.includes("33,78"))
      return { ok: false, status: statusWithLake };
    return answerWith(waypoints.split("|").length - 1);
  });
}

const road = { kilometres: 4, minutes: 10, line: [leh, stupa] };

test("asks once for all roads of a day", async () => {
  mockRoads(400);
  expect(await getRoads([leh, stupa, leh])).toEqual([road, road]);
  expect(fetchRoad).toHaveBeenCalledTimes(1);
});

test("a place without a road doesn't take the other roads away", async () => {
  mockRoads(400);
  const roads = await getRoads([leh, stupa, lake, leh, stupa]);
  expect(roads).toEqual([road, null, null, road]);
  expect(await getRoads([leh, lake])).toEqual([null]);
});

test("a service that is too busy is not the same as no road", async () => {
  mockRoads(429);
  await expect(getRoads([leh, stupa, lake])).rejects.toThrow("429");
});
