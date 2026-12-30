import { describe, expect, it } from "vitest";
import { createCanvas, emptyContent } from "./canvas";
import { iso2dateGroup, iso2dateKind, canvas2listed, canvases2sections, type ListedCanvas } from "./canvasList";

const at = (year: number, month: number, day: number, hour = 12, minute = 0) =>
  new Date(year, month - 1, day, hour, minute).toISOString();

function canvas(title: string, openedAt: string): ListedCanvas {
  const created = createCanvas({ ...emptyContent(), title }, openedAt);
  return canvas2listed({ ...created, id: title || "blank" }, "Untitled");
}

describe("date grouping", () => {
  const justAfterMidnight = new Date(2026, 2, 1, 0, 1);

  it("counts calendar days, not 24 hours", () => {
    expect(iso2dateGroup(at(2026, 3, 1, 0, 0), justAfterMidnight)).toBe("today");
    expect(iso2dateGroup(at(2026, 2, 28, 23, 59), justAfterMidnight)).toBe("yesterday");
    expect(iso2dateGroup(at(2026, 2, 28, 0, 0), new Date(2026, 2, 1, 23, 59))).toBe("yesterday");
  });

  it.each([
    [2, "week"],
    [7, "week"],
    [8, "month"],
    [30, "month"],
    [31, "older"],
    [-1, "today"],
  ])("puts %i days ago into %s", (days, group) => {
    expect(iso2dateGroup(at(2026, 3, 31 - days), new Date(2026, 2, 31, 8))).toBe(group);
  });

  it("crosses a year boundary", () => {
    const newYear = new Date(2026, 0, 1, 0, 1);
    expect(iso2dateGroup(at(2025, 12, 31, 23, 59), newYear)).toBe("yesterday");
    expect(iso2dateKind(at(2025, 12, 31, 23, 59), newYear)).toBe("older");
    expect(iso2dateKind(at(2026, 1, 1, 0, 0), newYear)).toBe("today");
    expect(iso2dateKind(at(2026, 1, 1), new Date(2026, 0, 2))).toBe("thisYear");
  });
});

describe("canvases2sections", () => {
  const now = new Date(2026, 2, 3, 18);
  const sorted = [canvas("a", at(2026, 3, 3)), canvas("b", at(2026, 3, 3)), canvas("c", at(2026, 1, 1))];
  const sizes = (query: Pick<Parameters<typeof canvases2sections>[1], "view" | "sort">) =>
    canvases2sections(sorted, { ...query, now }).map(({ group, canvases }) => [group, canvases.length]);

  it("splits rows sorted by opening time by date, omitting empty groups", () => {
    expect(sizes({ view: "row", sort: "opened" })).toEqual([
      ["today", 2],
      ["older", 1],
    ]);
  });

  it.each([
    { view: "picture", sort: "opened" },
    { view: "row", sort: "name" },
  ] as const)("does not split $view sorted by $sort", (query) => {
    expect(sizes(query)).toEqual([[null, 3]]);
  });

  it("has no section without canvases", () => {
    expect(canvases2sections([], { view: "row", sort: "opened", now })).toEqual([]);
  });
});
