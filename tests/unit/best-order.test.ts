import { findBestOrder } from "@/lib/best-order";

function getTimes(spots: number[]) {
  return spots.map((from) => spots.map((to) => Math.abs(from - to)));
}

function sortSpots(spots: number[], fixedPositions = [0]) {
  const stays = spots.map((_, position) => fixedPositions.includes(position));
  return findBestOrder(stays, getTimes(spots)).map((stop) => spots[stop]);
}

test("doesn't drive back and forth", () => {
  expect(sortSpots([0, 70, 10, 60, 20])).toEqual([0, 10, 20, 60, 70]);
});

test("the nearest place first isn't always the best way", () => {
  expect(sortSpots([0, -11, 10, 30])).toEqual([0, -11, 10, 30]);
  expect(sortSpots([0, 30, 10, -11])).toEqual([0, -11, 10, 30]);
});

test("the first place and places with a time stay where they are", () => {
  expect(sortSpots([50, 90, 10, 60, 20], [0, 3])).toEqual([50, 20, 10, 60, 90]);
  expect(sortSpots([0, 80, 10, 90, 20], [0, 3])).toEqual([0, 10, 20, 90, 80]);
});

test("one-way streets can make a way back longer", () => {
  const times = [
    [0, 5, 9],
    [5, 0, 9],
    [9, 1, 0],
  ];
  expect(findBestOrder([true, false, false], times)).toEqual([0, 2, 1]);
});

test("keeps a day that is already in the best order", () => {
  expect(sortSpots([0, 10, 20])).toEqual([0, 10, 20]);
  expect(sortSpots([5, 5, 5])).toEqual([5, 5, 5]);
  expect(sortSpots([5])).toEqual([5]);
});

test("finds the shortest of all 720 orders", () => {
  expect(sortSpots([31, 4, 15, 92, 65, 35, 89])).toEqual([
    31, 15, 4, 35, 65, 89, 92,
  ]);
});
