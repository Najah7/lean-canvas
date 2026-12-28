import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvas, emptyContent, type LeanCanvas } from "@/features/canvas/models/canvas";
import { BROKEN_KEY, DATA_KEY, DRAFT_KEY, localCanvasRepository as repository } from "./repository";

const NOW = "2026-01-05T00:00:00.000Z";
const canvas = (title: string): LeanCanvas => createCanvas({ ...emptyContent(), title }, "", NOW);
const draft = (title: string) => JSON.stringify({ ...emptyContent(), title, version: 1, updatedAt: NOW });

let items: Map<string, string>;
let failingKeys: Set<string>;

beforeEach(() => {
  items = new Map();
  failingKeys = new Set();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => {
        if (failingKeys.has(key)) throw new Error("QuotaExceededError");
        items.set(key, value);
      },
      removeItem: (key: string) => void items.delete(key),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("canvas repository", () => {
  it("returns what was saved", async () => {
    const saved = { ...canvas("a"), frame: "gold" as const, earlyAdopters: "1行目\n2行目" };
    await repository.save(saved);
    expect(await repository.find(saved.id)).toEqual(saved);
    expect(await repository.find("unknown")).toBeNull();
  });

  it("replaces only the target canvas", async () => {
    const [first, second] = [canvas("a"), canvas("b")];
    await repository.save(first);
    await repository.save(second);
    await repository.save({ ...first, title: "a2" });
    expect((await repository.list()).map(({ title }) => title)).toEqual(["a2", "b"]);
  });

  it("restores a removed canvas by saving it again", async () => {
    const [first, second] = [canvas("a"), canvas("b")];
    await repository.save(first);
    await repository.save(second);
    await repository.remove(first.id);
    expect(await repository.list()).toEqual([second]);
    await repository.save(first);
    expect(await repository.find(first.id)).toEqual(first);
  });

  it("writes synchronously, for saves on page leave", () => {
    void repository.save(canvas("a"));
    expect(items.has(DATA_KEY)).toBe(true);
  });

  it("rejects when saving fails", async () => {
    failingKeys.add(DATA_KEY);
    await expect(repository.save(canvas("a"))).rejects.toThrow();
  });
});

describe("broken data", () => {
  const valid = canvas("a");
  it.each([
    ["not JSON", "{oops"],
    ["null", "null"],
    ["another version", JSON.stringify({ version: 1, canvases: [] })],
    ["no list", JSON.stringify({ version: 2 })],
    ["missing block", JSON.stringify({ version: 2, canvases: [{ ...valid, blocks: {} }] })],
    ["unknown frame", JSON.stringify({ version: 2, canvases: [{ ...valid, frame: "silver" }] })],
    ["invalid date", JSON.stringify({ version: 2, canvases: [{ ...valid, lastOpenedAt: "x" }] })],
  ])("is moved aside: %s", async (_, raw) => {
    items.set(DATA_KEY, raw);
    expect(await repository.list()).toEqual([]);
    expect(items.get(BROKEN_KEY)).toBe(raw);
    expect(items.has(DATA_KEY)).toBe(false);
  });

  it("is not overwritten when it cannot be moved aside", async () => {
    items.set(DATA_KEY, "{oops");
    failingKeys.add(BROKEN_KEY);
    await expect(repository.save(valid)).rejects.toThrow();
    expect(items.get(DATA_KEY)).toBe("{oops");
  });
});

describe("draft import", () => {
  it("happens once and removes the draft", async () => {
    items.set(DRAFT_KEY, draft("下書き"));
    expect(await repository.list()).toMatchObject([{ title: "下書き", updatedAt: NOW, lastOpenedAt: NOW }]);
    expect(items.has(DRAFT_KEY)).toBe(false);
    expect(await repository.list()).toHaveLength(1);
  });

  it("skips a blank draft", async () => {
    items.set(DRAFT_KEY, draft(" "));
    expect(await repository.list()).toEqual([]);
  });

  it("keeps the draft when the import cannot be saved", async () => {
    items.set(DRAFT_KEY, draft("下書き"));
    failingKeys.add(DATA_KEY);
    expect(await repository.list()).toEqual([]);
    expect(items.has(DRAFT_KEY)).toBe(true);
  });
});
