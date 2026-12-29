import type { Announcements, ClientRect } from "@dnd-kit/core";
import { getDragMessages } from "@/features/plan/drag-messages";
import {
  findDropTarget,
  getDayDropId,
  getMove,
} from "@/features/plan/drop-target";

type DragMessage = Parameters<Announcements["onDragOver"]>[0];

const places = [
  { id: "a", dayNumber: 1 },
  { id: "b", dayNumber: 1 },
  { id: "c", dayNumber: 2 },
];

test("dropping on a place takes its spot", () => {
  expect(getMove(places, "a", "b")).toEqual({
    placeId: "a",
    dayNumber: 1,
    index: 1,
  });
});

test("dropping on a day puts the place at its end", () => {
  expect(getMove(places, "c", getDayDropId(1))).toEqual({
    placeId: "c",
    dayNumber: 1,
    index: 2,
  });
});

test("dropping a place on itself changes nothing", () => {
  expect(getMove(places, "a", "a")).toBeUndefined();
});

function makeRect(top: number, height: number): ClientRect {
  return { top, height, bottom: top + height, left: 0, right: 100, width: 100 };
}

const rects = new Map([
  [getDayDropId(1), makeRect(0, 300)],
  ["b", makeRect(150, 60)],
  ["a", makeRect(90, 60)],
  [getDayDropId(2), makeRect(320, 200)],
  ["c", makeRect(410, 60)],
]);

function findTarget(y: number) {
  const targets = findDropTarget({
    pointerCoordinates: { x: 50, y },
    droppableRects: rects,
    droppableContainers: [...rects.keys()].map((id) => ({
      id,
      key: id,
      data: { current: undefined },
      disabled: false,
      node: { current: null },
      rect: { current: null },
    })),
    active: {
      id: "c",
      data: { current: undefined },
      rect: { current: { initial: null, translated: null } },
    },
    collisionRect: makeRect(y, 60),
  });
  return targets.at(0)?.id;
}

test.each([
  ["above the first place", 85, "a"],
  ["on a place", 160, "b"],
  ["below the last place", 250, getDayDropId(1)],
  ["between two days", 310, undefined],
])("the target %s", (_where, y, target) => {
  expect(findTarget(y)).toBe(target);
});

test("a screen reader hears names, not ids", () => {
  const named = places.map((place) => ({
    ...place,
    name: `Beach ${place.id}`,
  }));
  const messages = getDragMessages(named);
  const active = { id: "a" } as DragMessage["active"];
  const over = { id: "c" } as NonNullable<DragMessage["over"]>;

  expect(messages.onDragStart({ active })).toBe("Picked up Beach a.");
  expect(messages.onDragOver({ active, over })).toBe(
    "Beach a is over Day 2, number 1.",
  );
  expect(messages.onDragEnd({ active, over: null })).toBe(
    "Beach a was put in its old spot.",
  );
});
