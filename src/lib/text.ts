export const maxNameLength = 60;

export const connectionProblem =
  "That wasn't saved. Check your internet and try again.";

export function formatCount(count: number, noun: string) {
  return `${count} ${noun}${count === 1 ? "" : "s"}`;
}

export function formatFileSize(bytes: number) {
  const kilobytes = Math.ceil(bytes / 1024);
  if (kilobytes < 1000) return `${kilobytes} KB`;
  return `${(kilobytes / 1024).toFixed(1)} MB`;
}
