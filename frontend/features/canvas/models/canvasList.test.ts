import { describe, expect, it } from "vitest";
import { createCanvas, emptyContent, type LeanCanvas } from "./canvas";
import { dateGroup, dateKind, groupByDate, queryCanvases } from "./canvasList";

const at = (year: number, month: number, day: number, hour = 12, minute = 0) =>
  new Date(year, month - 1, day, hour, minute).toISOString();

function canvas(title: string, openedAt: string, isMe = true): LeanCanvas {
  const created = createCanvas({ ...emptyContent(), title }, "", openedAt);
  return { ...created, id: title || "blank", owner: { name: isMe ? "" : "other", isMe } };
}

const canvases = [
  canvas("Beta box", at(2026, 3, 1)),
  canvas("alpha box", at(2026, 3, 3), false),
  canvas("Gamma", at(2026, 3, 2)),
  canvas("", at(2026, 2, 1)),
];

const titles = (query: Partial<Parameters<typeof queryCanvases>[1]>) =>
  queryCanvases(canvases, { search: "", author: "all", sort: "opened", untitled: "Untitled", ...query }).map(
    ({ id }) => id,
  );

describe("queryCanvases", () => {
  it("sorts by last opened, newest first", () => {
    expect(titles({})).toEqual(["alpha box", "Gamma", "Beta box", "blank"]);
  });

  it("ignores case and surrounding spaces in the search", () => {
    expect(titles({ search: "  BOX " })).toEqual(["alpha box", "Beta box"]);
  });

  it("matches a blank title by the name shown for it", () => {
    expect(titles({ search: "untit" })).toEqual(["blank"]);
  });

  it("combines search, author and sort", () => {
    expect(titles({ search: "a", author: "me", sort: "name" })).toEqual(["Beta box", "Gamma"]);
    expect(titles({ search: "box", author: "shared", sort: "name" })).toEqual(["alpha box"]);
  });

  it("breaks ties in the same order whatever the input order", () => {
    const same = [canvas("b", at(2026, 1, 1)), canvas("a", at(2026, 1, 1))];
    const query = { search: "", author: "all", sort: "opened", untitled: "Untitled" } as const;
    expect(queryCanvases(same, query)).toEqual(queryCanvases([...same].reverse(), query));
  });
});

describe("date grouping", () => {
  const justAfterMidnight = new Date(2026, 2, 1, 0, 1);

  it("counts calendar days, not 24 hours", () => {
    expect(dateGroup(at(2026, 3, 1, 0, 0), justAfterMidnight)).toBe("today");
    expect(dateGroup(at(2026, 2, 28, 23, 59), justAfterMidnight)).toBe("yesterday");
    expect(dateGroup(at(2026, 2, 28, 0, 0), new Date(2026, 2, 1, 23, 59))).toBe("yesterday");
  });

  it.each([
    [2, "week"],
    [7, "week"],
    [8, "month"],
    [30, "month"],
    [31, "older"],
    [-1, "today"],
  ])("puts %i days ago into %s", (days, group) => {
    expect(dateGroup(at(2026, 3, 31 - days), new Date(2026, 2, 31, 8))).toBe(group);
  });

  it("crosses a year boundary", () => {
    const newYear = new Date(2026, 0, 1, 0, 1);
    expect(dateGroup(at(2025, 12, 31, 23, 59), newYear)).toBe("yesterday");
    expect(dateKind(at(2025, 12, 31, 23, 59), newYear)).toBe("older");
    expect(dateKind(at(2026, 1, 1, 0, 0), newYear)).toBe("today");
    expect(dateKind(at(2026, 1, 1), new Date(2026, 0, 2))).toBe("thisYear");
  });

  it("omits empty groups", () => {
    const groups = groupByDate(
      [canvas("a", at(2026, 3, 3)), canvas("b", at(2026, 3, 3)), canvas("c", at(2026, 1, 1))],
      new Date(2026, 2, 3, 18),
    );
    expect(groups.map(({ group, canvases }) => [group, canvases.length])).toEqual([
      ["today", 2],
      ["older", 1],
    ]);
  });
});
