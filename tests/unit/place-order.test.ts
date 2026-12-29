import { applyMove, getPlacesOfDay, moveInOrder } from "@/lib/place-order";

const places = [
  { id: "a", dayNumber: 1 },
  { id: "b", dayNumber: 1 },
  { id: "c", dayNumber: 1 },
  { id: "d", dayNumber: 2 },
];

function getIds(list: typeof places, dayNumber: number) {
  return getPlacesOfDay(list, dayNumber).map(({ id }) => id);
}

test("moves a place down and up in the list", () => {
  expect(moveInOrder(["a", "b", "c"], "a", 2)).toEqual(["b", "c", "a"]);
  expect(moveInOrder(["a", "b", "c"], "c", 0)).toEqual(["c", "a", "b"]);
});

test("moves a place to another day", () => {
  const moved = applyMove(places, { placeId: "a", dayNumber: 2, index: 1 });

  expect(getIds(moved, 1)).toEqual(["b", "c"]);
  expect(getIds(moved, 2)).toEqual(["d", "a"]);
});

test("changes nothing when the place was deleted", () => {
  const move = { placeId: "gone", dayNumber: 2, index: 0 };
  expect(applyMove(places, move)).toBe(places);
});

test("the screen and the server agree on every move", () => {
  for (const { id } of places) {
    for (const dayNumber of [1, 2]) {
      for (const index of [0, 1, 2, 3]) {
        const onScreen = applyMove(places, { placeId: id, dayNumber, index });
        const onServer = moveInOrder(getIds(places, dayNumber), id, index);
        expect(getIds(onScreen, dayNumber)).toEqual(onServer);
      }
    }
  }
});
