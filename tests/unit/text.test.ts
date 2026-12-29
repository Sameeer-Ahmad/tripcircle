import { formatCount, formatFileSize } from "@/lib/text";

test("one vote has no s", () => {
  expect(formatCount(1, "vote")).toBe("1 vote");
});

test("zero and two votes have an s", () => {
  expect(formatCount(0, "vote")).toBe("0 votes");
  expect(formatCount(2, "vote")).toBe("2 votes");
});

test("shows a file size in KB or MB", () => {
  expect(formatFileSize(20 * 1024)).toBe("20 KB");
  expect(formatFileSize(1.5 * 1024 * 1024)).toBe("1.5 MB");
});
