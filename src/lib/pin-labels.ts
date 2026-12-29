type ScreenSpot = { x: number; y: number };
type Pin = { spot: ScreenSpot; name?: string };
type Box = { left: number; right: number; top: number; bottom: number };

const sides = ["right", "left"] as const;
const halfPinWidth = 22;
const pinHeight = 48;
const halfGroupWidth = 48;
const maxLabelWidth = 208;

export type LabelSide = (typeof sides)[number];

function getPinBox({ spot: { x, y }, name }: Pin): Box {
  if (name === undefined)
    return {
      left: x - halfGroupWidth,
      right: x + halfGroupWidth,
      top: y - pinHeight / 2,
      bottom: y + pinHeight / 2,
    };

  return {
    left: x - halfPinWidth,
    right: x + halfPinWidth,
    top: y - pinHeight,
    bottom: y,
  };
}

function getLabelBox({ x, y }: ScreenSpot, name: string, side: LabelSide) {
  const width = Math.min(64 + name.length * 8, maxLabelWidth);
  const left = side === "right" ? x + halfPinWidth : x - halfPinWidth - width;
  return { left, right: left + width, top: y - pinHeight, bottom: y };
}

function isOverlapping(one: Box, other: Box) {
  return (
    one.left < other.right &&
    one.right > other.left &&
    one.top < other.bottom &&
    one.bottom > other.top
  );
}

export function getLabelSides(pins: Pin[], mapWidth: number) {
  const usedBoxes = pins.map(getPinBox);

  return pins.map(({ spot, name }) => {
    if (name === undefined) return undefined;

    return sides.find((side) => {
      const box = getLabelBox(spot, name, side);
      const isFree =
        box.left >= 0 &&
        box.right <= mapWidth &&
        !usedBoxes.some((usedBox) => isOverlapping(box, usedBox));
      if (isFree) usedBoxes.push(box);
      return isFree;
    });
  });
}
