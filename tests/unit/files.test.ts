import { createFilePath, isFileOfTrip } from "@/lib/file-paths";
import { getPaperProblem } from "@/lib/papers";

const tripId = "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1001";
const otherTripId = "0a6d1c1e-5b0f-4c55-9d0b-6a3f1f7c1002";
const fiveMegabytes = 5 * 1024 * 1024;

test("accepts a PDF of 5 MB, but nothing bigger", () => {
  const type = "application/pdf";

  expect(getPaperProblem({ type, size: fiveMegabytes })).toBeUndefined();
  expect(getPaperProblem({ type, size: fiveMegabytes + 1 })).toBe(
    "This file is too big. It can be up to 5 MB.",
  );
});

test("refuses an empty file", () => {
  expect(getPaperProblem({ type: "image/png", size: 0 })).toBe(
    "This file is empty.",
  );
});

test.each(["text/html", "image/svg+xml", ""])(
  "refuses a file of type '%s'",
  (type) => {
    expect(getPaperProblem({ type, size: 9 })).toBe(
      "Choose a PDF, JPG or PNG file.",
    );
  },
);

test("a file belongs to one trip only", () => {
  const path = createFilePath(tripId, "jpg");

  expect(isFileOfTrip(path, tripId)).toBe(true);
  expect(isFileOfTrip(path, otherTripId)).toBe(false);
});

test("refuses a file path that somebody changed", () => {
  const path = createFilePath(otherTripId, "jpg");
  expect(isFileOfTrip(`${tripId}/../${path}`, tripId)).toBe(false);
});
