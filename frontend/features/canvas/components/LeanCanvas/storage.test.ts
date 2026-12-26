import { afterEach, describe, expect, it, vi } from "vitest";
import { DRAFT_KEY, localDraftStorage, parseDraft } from "./storage";
import { getSnapshot } from "@/shared/notification/toast/store";
import { emptyCanvas } from "@/features/canvas/models/canvas";

const canvas = {
  ...emptyCanvas("2026-01-05T00:00:00.000Z"),
  title: "テスト",
  earlyAdopters: "1行目\n2行目",
};

function stubStorage(initial?: string) {
  const items = new Map<string, string>();
  if (initial !== undefined) items.set(DRAFT_KEY, initial);
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
    },
  });
}

afterEach(() => vi.unstubAllGlobals());

describe("draft storage", () => {
  it("loads what was saved", () => {
    stubStorage();
    localDraftStorage.save({ ...canvas, frame: "gold" });
    expect(localDraftStorage.load()).toEqual({ ...canvas, frame: "gold" });
  });

  it("returns null when nothing is saved", () => {
    stubStorage();
    expect(localDraftStorage.load()).toBeNull();
  });

  it.each([
    ["JSONでない", "{oops"],
    ["null", "null"],
    ["配列", "[]"],
    ["版が違う", JSON.stringify({ ...canvas, version: 2 })],
    ["blocksがない", JSON.stringify({ ...canvas, blocks: undefined })],
    ["項目が欠けている", JSON.stringify({ ...canvas, blocks: { problem: "a" } })],
    ["型が違う", JSON.stringify({ ...canvas, title: 1 })],
    ["知らない額縁", JSON.stringify({ ...canvas, frame: "silver" })],
  ])("壊れたデータ（%s）は null", (_, raw) => {
    expect(parseDraft(raw)).toBeNull();
  });

  it("does not throw when localStorage is unavailable", () => {
    vi.stubGlobal("window", {
      get localStorage(): Storage {
        throw new Error("SecurityError");
      },
    });
    expect(localDraftStorage.load()).toBeNull();
    expect(() => localDraftStorage.save(canvas)).not.toThrow();
    expect(getSnapshot()).toMatchObject([{ kind: "error" }]);
  });
});
