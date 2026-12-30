export type DatePeriod = "today" | "yesterday" | "weekday" | "month" | "pastMonth";

// Counted by calendar days of the device, so that a day with a clock change still counts as one.
function date2dayNumber(date: Date) {
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}

export function date2period(at: Date, now: Date): DatePeriod {
  const days = date2dayNumber(now) - date2dayNumber(at);
  // A clock behind the server gives a time in the future.
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days <= 6) return "weekday";
  return at.getFullYear() === now.getFullYear() ? "month" : "pastMonth";
}
