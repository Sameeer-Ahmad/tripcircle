import { getDriveTimes, guessDriveTimes } from "@/lib/drive-times";
import type { Point } from "@/lib/route-line";

jest.mock("next/cache", () => ({ cacheLife: jest.fn() }));

const baga: Point = [73.75, 15.55];
const island: Point = [74.75, 15.55];
const stops = [baga, island];

const askService = jest.fn();
globalThis.fetch = askService;

function answerWith(times: (number | null)[][]) {
  const sources_to_targets = times.map((row) => row.map((time) => ({ time })));
  askService.mockResolvedValue({
    ok: true,
    json: async () => ({ sources_to_targets }),
  });
}

beforeEach(() => askService.mockReset());

test("asks for all driving times at once and turns them into minutes", async () => {
  answerWith([
    [0, 1200],
    [1500, 0],
  ]);

  expect(await getDriveTimes(stops)).toEqual([
    [0, 20],
    [25, 0],
  ]);
  const [address, { body }] = askService.mock.calls[0];
  expect(address).toContain("/routematrix");
  expect(JSON.parse(body).sources).toEqual([
    { location: baga },
    { location: island },
  ]);
  expect(askService).toHaveBeenCalledTimes(1);
});

test("guesses the time when there is no road", async () => {
  answerWith([
    [0, null],
    [1500, 0],
  ]);
  const [[, guess]] = guessDriveTimes(stops);

  expect(guess).toBeGreaterThan(200);
  expect(await getDriveTimes(stops)).toEqual([
    [0, guess],
    [25, 0],
  ]);
});

test("guesses all times when the service doesn't answer", async () => {
  askService.mockResolvedValue({ ok: false, status: 429 });
  expect(await getDriveTimes(stops)).toEqual(guessDriveTimes(stops));

  askService.mockRejectedValue(new Error("no internet"));
  expect(await getDriveTimes(stops)).toEqual(guessDriveTimes(stops));
});
