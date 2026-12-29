import { existsSync } from "node:fs";
import { maxNoteLength } from "@/features/places/place-schema";
import { moreTrips } from "@/features/public-trips/more-trips";
import { sampleTrips } from "@/features/public-trips/sample-trips";
import { photoCredits } from "@/lib/photo-credits";
import { getSampleCover, getSamplePhoto } from "@/lib/trips";

const trips = [...sampleTrips, ...moreTrips];
const places = trips
  .flatMap(({ days }) => days)
  .flatMap(({ places }) => places);

test("every place of our example trips has a photo with an author", () => {
  const withAuthor = photoCredits.map(({ title }) => title);
  const isMissing = ({ name }: { name: string }) =>
    !withAuthor.includes(name) || !existsSync(`public${getSamplePhoto(name)}`);

  expect(places.filter(isMissing)).toEqual([]);
});

test("every example trip has a cover photo", () => {
  const isMissing = ({ cover }: { cover: string }) =>
    !existsSync(`public${getSampleCover(cover)}`);

  expect(trips.filter(isMissing)).toEqual([]);
});

test("the text of every example place fits in a copied trip", () => {
  const tooLong = places.filter(({ note }) => note.length > maxNoteLength);

  expect(tooLong).toEqual([]);
});
