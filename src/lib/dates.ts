const dayInMs = 24 * 60 * 60 * 1000;

const longDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

const shortDate = new Intl.DateTimeFormat("en-GB", {
  weekday: "short",
  day: "numeric",
  month: "short",
  timeZone: "UTC",
});

const indianDate = new Intl.DateTimeFormat("en-CA", {
  timeZone: "Asia/Kolkata",
});

export function getToday() {
  return new Date(indianDate.format(new Date()));
}

export function countDays(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / dayInMs);
}

export function addDays(date: Date, days: number) {
  return new Date(date.getTime() + days * dayInMs);
}

export function formatDates(startDate: Date | null, endDate: Date | null) {
  if (!startDate) return "No dates yet";
  if (!endDate) return `From ${longDate.format(startDate)}`;
  return longDate.formatRange(startDate, endDate).replace(/\s*–\s*/, " to ");
}

export function formatShortDate(date: Date) {
  return shortDate.format(date).replace(",", "");
}

const monthName = new Intl.DateTimeFormat("en-GB", {
  month: "long",
  year: "numeric",
  timeZone: "UTC",
});

export function formatMonth(month: Date) {
  return monthName.format(month);
}

export function addMonths(date: Date, months: number) {
  return new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth() + months));
}

export function listMonthDays(month: Date) {
  const firstDay = addMonths(month, 0);
  const dayCount = countDays(firstDay, addMonths(month, 1));
  const emptyCells = (firstDay.getUTCDay() + 6) % 7;
  const days = Array.from({ length: dayCount }, (_, index) =>
    addDays(firstDay, index),
  );
  return { emptyCells, days };
}

export function toDateInput(date: Date | null) {
  return date?.toISOString().slice(0, 10) ?? "";
}

export function formatTime(time: string) {
  const [hours, minutes] = time.split(":").map(Number);
  const period = hours < 12 ? "am" : "pm";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
}
