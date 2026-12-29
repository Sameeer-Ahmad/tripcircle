import { getLabelSides } from "@/lib/pin-labels";

const mapWidth = 600;

test("puts the name on the right of a pin", () => {
  const pin = { spot: { x: 300, y: 200 }, name: "Baga Beach" };
  expect(getLabelSides([pin], mapWidth)).toEqual(["right"]);
});

test("puts the name on the left at the edge of the map", () => {
  const pin = { spot: { x: 560, y: 200 }, name: "Palolem Beach" };
  expect(getLabelSides([pin], mapWidth)).toEqual(["left"]);
});

test("a name never covers another pin", () => {
  const fort = { spot: { x: 200, y: 200 }, name: "Fort Aguada" };
  const church = { spot: { x: 260, y: 205 }, name: "Bom Jesus" };
  expect(getLabelSides([fort, church], mapWidth)).toEqual(["left", "right"]);
});

test("hides a name without free space", () => {
  const group = { spot: { x: 60, y: 200 } };
  const fort = { spot: { x: 130, y: 210 }, name: "Fort Aguada" };
  const church = { spot: { x: 190, y: 210 }, name: "Bom Jesus" };
  expect(getLabelSides([group, fort, church], mapWidth)).toEqual([
    undefined,
    undefined,
    "right",
  ]);
});
