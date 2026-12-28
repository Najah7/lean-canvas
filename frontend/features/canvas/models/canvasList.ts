import { isBlank, type LeanCanvas } from "@/features/canvas/models/canvas";

export type SortKey = "opened" | "name";
export type ListView = "picture" | "row";
export type DateGroup = "today" | "yesterday" | "week" | "month" | "older";
export type DateKind = "today" | "thisYear" | "older";

type Query = {
  search: string;
  sort: SortKey;
};

const DAY_MS = 24 * 60 * 60 * 1000;

export type ListedCanvas = LeanCanvas & { displayName: string };

export function toListed(canvas: LeanCanvas, untitled: string): ListedCanvas {
  return { ...canvas, displayName: isBlank(canvas.title) ? untitled : canvas.title };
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

export function queryCanvases(canvases: readonly ListedCanvas[], { search, sort }: Query): ListedCanvas[] {
  const needle = search.trim().toLowerCase();
  return canvases
    .filter(({ displayName }) => displayName.toLowerCase().includes(needle))
    .sort((a, b) =>
      sort === "name" ? a.displayName.localeCompare(b.displayName, "ja") || byOpened(a, b) : byOpened(a, b),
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

export type ListSection = {
  /** Null when the canvases are not split by date. */
  group: DateGroup | null;
  canvases: ListedCanvas[];
};

type Sectioning = { view: ListView; sort: SortKey; now: Date };

/** Expects canvases already sorted by the given key. */
export function toSections(canvases: readonly ListedCanvas[], { view, sort, now }: Sectioning): ListSection[] {
  // Dates only follow each other in rows sorted by the time they were opened.
  const dated = view === "row" && sort === "opened";
  const sections: ListSection[] = [];
  for (const canvas of canvases) {
    const group = dated ? dateGroup(canvas.lastOpenedAt, now) : null;
    const last = sections.at(-1);
    if (last && last.group === group) last.canvases.push(canvas);
    else sections.push({ group, canvases: [canvas] });
  }
  return sections;
}
