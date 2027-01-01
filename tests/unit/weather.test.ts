import { addDays, getToday, toDateInput } from "@/lib/dates";
import { getSky } from "@/lib/sky";
import { getDateOfDay, getWeather } from "@/lib/weather";

jest.mock("next/cache", () => ({ cacheLife: jest.fn() }));

const baga = { latitude: 15.5553, longitude: 73.7517 };
const askService = jest.fn();
globalThis.fetch = askService;

function inDays(count: number) {
  return addDays(getToday(), count);
}

function getQuestion() {
  const url = new URL(askService.mock.calls[0][0]);
  const { latitude, longitude, start_date, end_date } = Object.fromEntries(
    url.searchParams,
  );
  return { host: url.host, latitude, longitude, start_date, end_date };
}

function answerWith(missingFacts: Record<string, null[]> = {}) {
  const daily = {
    weather_code: [3],
    temperature_2m_min: [21.4],
    temperature_2m_max: [30.6],
    precipitation_sum: [0],
    sunshine_duration: [36000],
    daylight_duration: [40000],
    ...missingFacts,
  };
  askService.mockResolvedValue({ ok: true, json: async () => ({ daily }) });
}

beforeEach(() => {
  askService.mockReset();
  answerWith();
});

test("names a day by its rain and sunshine", () => {
  const dry = { code: 3, rainInMm: 0 };
  expect(getSky({ ...dry, sunShare: 0.95 })).toBe("sunny");
  expect(getSky({ ...dry, sunShare: 0.5 })).toBe("partlyCloudy");
  expect(getSky({ ...dry, sunShare: 0.1 })).toBe("cloudy");
  expect(getSky({ code: 95, rainInMm: 0.3, sunShare: 0.9 })).toBe("sunny");

  const sunShare = 0.9;
  expect(getSky({ code: 53, rainInMm: 1.1, sunShare })).toBe("lightRain");
  expect(getSky({ code: 63, rainInMm: 12, sunShare })).toBe("rain");
  expect(getSky({ code: 73, rainInMm: 12, sunShare })).toBe("snow");
  expect(getSky({ code: 95, rainInMm: 12, sunShare })).toBe("storm");
});

test("uses the forecast for the next two weeks", async () => {
  const date = toDateInput(inDays(14));
  expect(await getWeather(baga, inDays(14))).toEqual({
    sky: "sunny",
    low: 21,
    high: 31,
    isLastYear: false,
  });
  expect(getQuestion()).toEqual({
    host: "api.open-meteo.com",
    latitude: "15.56",
    longitude: "73.75",
    start_date: date,
    end_date: date,
  });
});

test("looks at last year for a trip further away", async () => {
  const date = inDays(15);
  expect(await getWeather(baga, date)).toMatchObject({ isLastYear: true });

  const { host, start_date } = getQuestion();
  expect(host).toBe("archive-api.open-meteo.com");
  expect(start_date).toBe(
    `${date.getUTCFullYear() - 1}-${toDateInput(date).slice(5)}`,
  );
});

test("has nothing for past days and for trips after more than a year", async () => {
  expect(await getWeather(baga, inDays(-1))).toBeUndefined();
  expect(await getWeather(baga, inDays(400))).toBeUndefined();
  expect(askService).not.toHaveBeenCalled();
});

test("shows nothing when the service doesn't know a day yet", async () => {
  answerWith({ temperature_2m_min: [null], temperature_2m_max: [null] });
  expect(await getWeather(baga, inDays(14))).toBeUndefined();

  answerWith({ sunshine_duration: [null] });
  expect(await getWeather(baga, inDays(14))).toBeUndefined();
});

test("the plan works without the weather service", async () => {
  askService.mockResolvedValue({ ok: false, status: 429 });
  expect(await getWeather(baga, inDays(1))).toBeUndefined();

  askService.mockRejectedValue(new Error("no internet"));
  expect(await getWeather(baga, inDays(1))).toBeUndefined();
});

test("knows the date of a day, also over the end of a year", () => {
  expect(toDateInput(getDateOfDay("2027-12-31", 1))).toBe("2027-12-31");
  expect(toDateInput(getDateOfDay("2027-12-31", 2))).toBe("2028-01-01");
});
