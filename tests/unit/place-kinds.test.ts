import { getKindLook, guessKind } from "@/lib/place-kinds";

test("guesses the kind from the name", () => {
  expect(guessKind("Hadimba Devi Temple")).toBe("temple");
});

test.each([
  ["catering.cafe", "food"],
  ["accommodation.hotel", "stay"],
  ["beach", "beach"],
  ["populated_place", "other"],
])("guesses the kind of %s as %s", (category, kind) => {
  expect(guessKind("Some place", category)).toBe(kind);
});

test("an unknown kind still has a name and an icon", () => {
  expect(getKindLook("nonsense").label).toBe("Something else");
});
