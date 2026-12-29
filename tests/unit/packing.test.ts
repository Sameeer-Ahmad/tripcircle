import { getPackingProgress, isPacked } from "@/lib/packing";

const everyone = ["asha", "rahul"];

test("one person brings it, so only their tick counts", () => {
  const speaker = { broughtById: "asha" };

  expect(isPacked({ ...speaker, tickedIds: ["asha"] }, everyone)).toBe(true);
  expect(isPacked({ ...speaker, tickedIds: ["rahul"] }, everyone)).toBe(false);
});

test("everyone brings it, so everyone has to tick it", () => {
  const jacket = { broughtById: null };

  expect(isPacked({ ...jacket, tickedIds: ["asha"] }, everyone)).toBe(false);
  expect(isPacked({ ...jacket, tickedIds: everyone }, everyone)).toBe(true);
});

test("says how much is ready", () => {
  expect(getPackingProgress(0, 0)).toBe("Nothing to pack yet");
  expect(getPackingProgress(4, 6)).toBe("4 of 6 things are ready");
  expect(getPackingProgress(2, 2)).toBe("Everything is ready");
});
