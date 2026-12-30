import { describe, expect, it, vi } from "vitest";
import { createCanvas, emptyContent } from "@/features/canvas/models/canvas";
import { canvas2listed, type ListView } from "@/features/canvas/models/canvasList";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { createCanvasListStore, SEARCH_DELAY_MS, type CanvasListOperations } from "./store";

const canvas = canvas2listed({ ...createCanvas(emptyContent(), "2026-01-01T00:00:00.000Z"), id: "a" }, "Untitled");

function setup() {
  const operations = {
    rename: vi.fn(async (): Promise<CanvasFailure | null> => null),
    remove: vi.fn(async (): Promise<CanvasFailure | null> => null),
    restore: vi.fn(async (): Promise<CanvasFailure | null> => null),
  } satisfies CanvasListOperations;
  const onFailure = vi.fn();
  const viewStorage = { load: vi.fn((): ListView => "row"), save: vi.fn() };
  const store = createCanvasListStore({ operations, onFailure, viewStorage });
  const unsubscribe = store.subscribe(() => {});
  return { operations, onFailure, viewStorage, store, unsubscribe };
}

describe("list store", () => {
  it("loads the saved view", () => {
    const { store } = setup();
    expect(store.getSnapshot()).toMatchObject({ view: "row" });
  });

  it("renames with the trimmed name and ignores a blank one", async () => {
    const { store, operations } = setup();
    await store.rename(canvas, "  new name ");
    await store.rename({ ...canvas, title: "old" }, "   ");
    expect(operations.rename).toHaveBeenCalledExactlyOnceWith("a", "new name");
  });

  it("does nothing for an unchanged name", async () => {
    const { store, operations } = setup();
    await store.remove(canvas);
    await store.rename({ ...canvas, title: "same" }, " same ");
    expect(operations.rename).not.toHaveBeenCalled();
    expect(store.getSnapshot().deleted).toBe(canvas);
  });

  it("offers to undo a removal", async () => {
    const { store, operations } = setup();
    await store.remove(canvas);
    expect(store.getSnapshot().deleted).toBe(canvas);
    expect(await store.undo()).toBe("a");
    expect(operations.restore).toHaveBeenCalledExactlyOnceWith("a");
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("drops the undo on the next operation and when the page is hidden", async () => {
    const { store, unsubscribe } = setup();
    await store.remove(canvas);
    store.setView("picture");
    expect(store.getSnapshot().deleted).toBeNull();

    await store.remove(canvas);
    unsubscribe();
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("keeps the search and order, and drops the undo when they change", async () => {
    const { store } = setup();
    await store.remove(canvas);
    store.setSearch("box");
    expect(store.getSnapshot()).toMatchObject({ search: "box", deleted: null });

    await store.remove(canvas);
    store.setSort("name");
    expect(store.getSnapshot()).toMatchObject({ sort: "name", deleted: null });
  });

  it("applies the search once typing pauses", async () => {
    vi.useFakeTimers();
    const { store } = setup();
    store.setSearch("b");
    await vi.advanceTimersByTimeAsync(SEARCH_DELAY_MS - 1);
    store.setSearch("bo");
    expect(store.getSnapshot()).toMatchObject({ search: "bo", appliedSearch: "" });

    await vi.advanceTimersByTimeAsync(SEARCH_DELAY_MS);
    expect(store.getSnapshot()).toMatchObject({ appliedSearch: "bo" });
    vi.useRealTimers();
  });

  it("does not bring the undo back after a slow removal", async () => {
    const { store } = setup();
    const removing = store.remove(canvas);
    store.dismissUndo();
    await removing;
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("reports failures and does not offer to undo a failed removal", async () => {
    const { store, operations, onFailure } = setup();
    operations.remove.mockResolvedValueOnce("unauthorized");
    await store.remove(canvas);
    operations.rename.mockResolvedValueOnce("requestFailed");
    await store.rename(canvas, "new");
    expect(onFailure.mock.calls).toEqual([["unauthorized"], ["requestFailed"]]);
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("keeps the undo available when restoring fails", async () => {
    const { store, operations, onFailure } = setup();
    await store.remove(canvas);
    operations.restore.mockResolvedValueOnce("requestFailed");
    expect(await store.undo()).toBeNull();
    expect(onFailure).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().deleted).toBe(canvas);
  });
});
