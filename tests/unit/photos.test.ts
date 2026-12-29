import {
  getPhotoDay,
  isOnMap,
  noDay,
  readSpot,
  readTakenAt,
} from "@/lib/photos";

const trip = { startDate: new Date("2027-03-05"), dayCount: 3 };

test("reads the date that the camera saved", () => {
  expect(readTakenAt("2027:03:06 23:59:10")).toBe("2027-03-06T23:59:10.000Z");
});

test.each([
  "",
  "hello",
  "0000:00:00 00:00:00",
  "0000:01:01 10:00:00",
  "2027:13:45 10:00:00",
])("ignores the wrong camera date '%s'", (cameraDate) => {
  expect(readTakenAt(cameraDate)).toBeNull();
});

test.each([
  ["2027-03-05T00:00:00Z", 1],
  ["2027-03-07T14:00:00Z", 3],
  ["2027-03-04T23:59:00Z", noDay],
  ["2027-03-08T00:00:01Z", noDay],
])("a photo from %s goes to day %s", (takenAt, dayNumber) => {
  expect(getPhotoDay(new Date(takenAt), trip)).toBe(dayNumber);
});

test("a photo without a place is not on the map", () => {
  expect(isOnMap(readSpot(32.1, 77.2))).toBe(true);
  expect(isOnMap(readSpot())).toBe(false);
  expect(isOnMap(readSpot(0, 0))).toBe(false);
  expect(isOnMap(readSpot(200, 77.2))).toBe(false);
  expect(isOnMap(readSpot(15.5, Infinity))).toBe(false);
});
