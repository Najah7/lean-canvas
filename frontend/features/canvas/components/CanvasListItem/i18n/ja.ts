import type { DateKind } from "@/features/canvas/models/canvasList";

function time(date: Date) {
  return `${date.getHours()}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function date(value: Date, kind: DateKind) {
  if (kind === "today") return time(value);
  const monthDay = `${value.getMonth() + 1}月${value.getDate()}日`;
  return kind === "thisYear" ? monthDay : `${value.getFullYear()}年${monthDay}`;
}

export const ja = {
  rowDate: date,
  cardDate: (value: Date, kind: DateKind) => (kind === "today" ? `今日 ${time(value)}` : date(value, kind)),
} as const;
