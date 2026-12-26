import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createDraftStore, SAVE_DELAY_MS } from "./store";
import { emptyCanvas, type LeanCanvas } from "@/features/canvas/models/canvas";

function fakeStorage(saved: LeanCanvas | null = null) {
  return { load: vi.fn(() => saved), save: vi.fn() };
}

const rename = (title: string) => (current: LeanCanvas) => ({ ...current, title });

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

describe("draft store", () => {
  it("does not save on load alone", () => {
    const storage = fakeStorage();
    const store = createDraftStore({ storage });
    const unsubscribe = store.subscribe(() => {});
    store.getSnapshot();
    unsubscribe();
    vi.runAllTimers();
    expect(storage.save).not.toHaveBeenCalled();
  });

  it("applies an early change on top of the saved draft", () => {
    const saved = emptyCanvas("");
    saved.blocks.problem = "保存済み";
    const storage = fakeStorage(saved);
    const store = createDraftStore({ storage });
    store.update(rename("新"));
    expect(store.getSnapshot().blocks.problem).toBe("保存済み");
  });

  it("saves once, 500ms after input stops", () => {
    const storage = fakeStorage();
    const store = createDraftStore({ storage });
    store.update(rename("a"));
    vi.advanceTimersByTime(SAVE_DELAY_MS - 1);
    store.update(rename("ab"));
    vi.advanceTimersByTime(SAVE_DELAY_MS - 1);
    expect(storage.save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(storage.save).toHaveBeenCalledTimes(1);
    expect(storage.save.mock.lastCall?.[0].title).toBe("ab");
  });

  it("saves pending changes on leave", () => {
    const storage = fakeStorage();
    const store = createDraftStore({ storage });
    const unsubscribe = store.subscribe(() => {});
    store.update(rename("a"));
    unsubscribe();
    expect(storage.save).toHaveBeenCalledTimes(1);
    vi.runAllTimers();
    expect(storage.save).toHaveBeenCalledTimes(1);
  });
});
