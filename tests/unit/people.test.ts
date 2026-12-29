import { getInitial } from "@/lib/people";

test.each([
  ["Asha", "A"],
  ["🌴 Fred", "🌴"],
])("the circle of “%s” shows “%s”", (name, initial) => {
  expect(getInitial(name)).toBe(initial);
});
