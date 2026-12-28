import { isBlank, type LeanCanvas } from "@/features/canvas/models/canvas";

export type AuthorFilter = "all" | "me" | "shared";
export type SortKey = "opened" | "name";
export type ListView = "picture" | "row";
export type DateGroup = "today" | "yesterday" | "week" | "month" | "older";
export type DateKind = "today" | "thisYear" | "older";

export type ListItem = {
  canvas: LeanCanvas;
  name: string;
  href: string;
  author: string;
  date: string;
};

type Query = {
  search: string;
  author: AuthorFilter;
  sort: SortKey;
  untitled: string;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export function displayTitle({ title }: Pick<LeanCanvas, "title">, untitled: string): string {
  return isBlank(title) ? untitled : title;
}

const time = (iso: string) => Date.parse(iso) || 0;

// The last two keys make the order total, so that a restored canvas returns to its old place.
function byOpened(a: LeanCanvas, b: LeanCanvas): number {
  return (
    time(b.lastOpenedAt) - time(a.lastOpenedAt) ||
    time(b.createdAt) - time(a.createdAt) ||
    a.id.localeCompare(b.id)
  );
}

export function queryCanvases(
  canvases: readonly LeanCanvas[],
  { search, author, sort, untitled }: Query,
): LeanCanvas[] {
  const needle = search.trim().toLowerCase();
  return canvases
    .filter(
      (canvas) =>
        (author === "all" || canvas.owner.isMe === (author === "me")) &&
        displayTitle(canvas, untitled).toLowerCase().includes(needle),
    )
    .sort((a, b) =>
      sort === "name"
        ? displayTitle(a, untitled).localeCompare(displayTitle(b, untitled), "ja") || byOpened(a, b)
        : byOpened(a, b),
    );
}

// Rounded because a calendar day is not 24 hours long across a DST change.
function calendarDaysAgo(date: Date, now: Date): number {
  const midnight = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  return Math.round((midnight(now) - midnight(date)) / DAY_MS);
}

export function dateGroup(iso: string, now: Date): DateGroup {
  const days = calendarDaysAgo(new Date(iso), now);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days <= 7) return "week";
  if (days <= 30) return "month";
  return "older";
}

export function dateKind(iso: string, now: Date): DateKind {
  const date = new Date(iso);
  if (calendarDaysAgo(date, now) <= 0) return "today";
  return date.getFullYear() === now.getFullYear() ? "thisYear" : "older";
}

/** Expects canvases already sorted by last opened. */
export function groupByDate(
  canvases: readonly LeanCanvas[],
  now: Date,
): { group: DateGroup; canvases: LeanCanvas[] }[] {
  const groups: { group: DateGroup; canvases: LeanCanvas[] }[] = [];
  for (const canvas of canvases) {
    const group = dateGroup(canvas.lastOpenedAt, now);
    const last = groups.at(-1);
    if (last?.group === group) last.canvases.push(canvas);
    else groups.push({ group, canvases: [canvas] });
  }
  return groups;
}
