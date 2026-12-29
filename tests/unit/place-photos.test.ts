import { findPlacePhoto } from "@/lib/place-photos";
import { getCover } from "@/lib/trips";

const beach = {
  name: "Vagator Beach",
  address: "Goa",
  latitude: 15.6,
  longitude: 73.73,
};

const file = {
  thumburl: "https://thumb.wikimedia.org/vagator.jpg?utm_source=wiki",
  descriptionurl: "https://commons.wikimedia.org/wiki/File:Vagator.jpg",
  width: 3000,
  height: 2000,
  mime: "image/jpeg",
  extmetadata: {
    Artist: { value: '<a href="/wiki/User:Asha">Asha &amp; Rahul</a>' },
    LicenseShortName: { value: "CC BY 4.0" },
    LicenseUrl: { value: "https://creativecommons.org/licenses/by/4.0" },
  },
};

const photo = {
  url: "https://thumb.wikimedia.org/vagator.jpg",
  page: file.descriptionurl,
  author: "Asha & Rahul",
  license: "CC BY 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by/4.0",
};

const article = {
  title: "Vagator Beach",
  pageimage: "Vagator.jpg",
  coordinates: [{ lat: 15.61, lon: 73.74 }],
};

const askWeb = jest.fn();
beforeAll(() => {
  global.fetch = askWeb;
});
beforeEach(() => askWeb.mockReset());

function answerWith(...answers: object[][]) {
  for (const pages of answers)
    askWeb.mockResolvedValueOnce({
      ok: true,
      json: async () => ({ query: { pages } }),
    });
}

test("takes the photo of the article about the place", async () => {
  answerWith([article], [{ title: "File:Vagator.jpg", imageinfo: [file] }]);
  expect(await findPlacePhoto(beach)).toEqual(photo);
  expect(String(askWeb.mock.calls[1][0])).toContain("titles=File%3AVagator");
});

test.each([
  ["another place", { ...article, title: "Anjuna" }],
  ["far away", { ...article, coordinates: [{ lat: 22.4, lon: 114 }] }],
  ["without a spot", { ...article, coordinates: undefined }],
])("searches for a nearby photo if the article is %s", async (_, page) => {
  answerWith([page], [{ title: "File:Vagator.jpg", imageinfo: [file] }]);
  expect(await findPlacePhoto(beach)).toEqual(photo);
  expect(String(askWeb.mock.calls[1][0])).toContain("nearcoord%3A2km");
});

test.each([
  ["small", { ...file, width: 400 }],
  ["not a photo", { ...file, mime: "image/png" }],
  ["without a license", { ...file, extmetadata: {} }],
  ["on another website", { ...file, thumburl: "https://bad.example/a.jpg" }],
])("finds nothing if the file is %s", async (_, badFile) => {
  answerWith([], [{ title: "File:Vagator.jpg", imageinfo: [badFile] }]);
  expect(await findPlacePhoto(beach)).toBeNull();
});

test("never asks about a pin somebody put on the map", async () => {
  const ownPin = { ...beach, name: "Riya's house", address: "" };
  expect(await findPlacePhoto(ownPin)).toBeNull();
  expect(askWeb).not.toHaveBeenCalled();
});

test("waits and asks again if Wikipedia is busy", async () => {
  jest.useFakeTimers();
  const headers = new Headers({ "retry-after": "24" });
  askWeb.mockResolvedValueOnce({ ok: false, status: 429, headers });
  answerWith([article], [{ title: "File:Vagator.jpg", imageinfo: [file] }]);

  const search = findPlacePhoto(beach);
  await jest.advanceTimersByTimeAsync(23_000);
  expect(askWeb).toHaveBeenCalledTimes(1);
  await jest.advanceTimersByTimeAsync(1_000);
  expect(await search).toEqual(photo);
  jest.useRealTimers();
});

test("a busy search is different from no photo", async () => {
  askWeb.mockResolvedValue({
    ok: true,
    json: async () => ({ error: { code: "cirrussearch-too-busy-error" } }),
  });
  await expect(findPlacePhoto(beach)).rejects.toThrow("too-busy");
});

test("no answer is different from no photo", async () => {
  askWeb.mockRejectedValue(new Error("no internet"));
  await expect(findPlacePhoto(beach)).rejects.toThrow("no internet");
});

const trip = { id: "1a", cover: null, places: [] };
const fort = { dayNumber: 1, kind: "sight", photo: { url: "/fort.jpg" } };

test("the cover is the first good photo of a planned day", () => {
  const idea = { ...fort, dayNumber: 0, photo: { url: "/idea.jpg" } };
  const hotel = { ...fort, kind: "stay", photo: { url: "/hotel.jpg" } };
  const places = [idea, hotel, fort];
  expect(getCover({ ...trip, places })).toBe("/fort.jpg");
  expect(getCover({ ...trip, places, cover: "beach" })).toBe(
    "/photos/covers/beach.jpg",
  );
});

test("a trip without photos gets one of our covers", () => {
  expect(getCover(trip)).toBe("/photos/covers/valley.jpg");
});

test("tells Wikipedia the address of the live app", async () => {
  process.env.VERCEL_PROJECT_PRODUCTION_URL = "tripcircle.example";
  answerWith([], []);
  await findPlacePhoto(beach);
  delete process.env.VERCEL_PROJECT_PRODUCTION_URL;

  const { headers } = askWeb.mock.calls[0][1];
  expect(headers["User-Agent"]).toBe(
    "TripCircle/1.0 (https://tripcircle.example)",
  );
});
