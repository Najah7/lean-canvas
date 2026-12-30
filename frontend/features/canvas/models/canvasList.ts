import { title2displayTitle, type LeanCanvas } from "@/features/canvas/models/canvas";

export type SortKey = "opened" | "name";
export type ListView = "picture" | "row";
export type DateGroup = "today" | "yesterday" | "week" | "month" | "older";
export type DateKind = "today" | "thisYear" | "older";

const DAY_MS = 24 * 60 * 60 * 1000;

export type ListedCanvas = LeanCanvas & { displayName: string };

export function canvas2listed(canvas: LeanCanvas, untitled: string): ListedCanvas {
  return { ...canvas, displayName: title2displayTitle(canvas.title, untitled) };
}

// Rounded because a calendar day is not 24 hours long across a DST change.
function date2daysAgo(date: Date, now: Date): number {
  const date2midnight = (value: Date) => new Date(value.getFullYear(), value.getMonth(), value.getDate()).getTime();
  return Math.round((date2midnight(now) - date2midnight(date)) / DAY_MS);
}

export function iso2dateGroup(iso: string, now: Date): DateGroup {
  const days = date2daysAgo(new Date(iso), now);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days <= 7) return "week";
  if (days <= 30) return "month";
  return "older";
}

export function iso2dateKind(iso: string, now: Date): DateKind {
  const date = new Date(iso);
  if (date2daysAgo(date, now) <= 0) return "today";
  return date.getFullYear() === now.getFullYear() ? "thisYear" : "older";
}

export type ListSection = {
  /** Null when the canvases are not split by date. */
  group: DateGroup | null;
  canvases: ListedCanvas[];
};

type Sectioning = { view: ListView; sort: SortKey; now: Date };

/** Expects canvases already sorted by the given key, as the backend returns them. */
export function canvases2sections(canvases: readonly ListedCanvas[], { view, sort, now }: Sectioning): ListSection[] {
  // Dates only follow each other in rows sorted by the time they were opened.
  const dated = view === "row" && sort === "opened";
  const sections: ListSection[] = [];
  for (const canvas of canvases) {
    const group = dated ? iso2dateGroup(canvas.lastOpenedAt, now) : null;
    const last = sections.at(-1);
    if (last && last.group === group) last.canvases.push(canvas);
    else sections.push({ group, canvases: [canvas] });
  }
  return sections;
}
