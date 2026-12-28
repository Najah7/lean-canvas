import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvas, emptyContent, type CanvasContent, type LeanCanvas } from "@/features/canvas/models/canvas";
import { getSnapshot as getToasts } from "@/shared/notification/toast/store";
import type { CanvasSource } from "./source";
import { createCanvasStore, SAVE_DELAY_MS } from "./store";

const NOW = new Date("2026-01-05T00:00:00.000Z");
const OPENED_BEFORE = "2026-01-01T00:00:00.000Z";
const saved = createCanvas({ ...emptyContent(), title: "保存済み" }, "", OPENED_BEFORE);

function setup(source: CanvasSource, stored: LeanCanvas | null = null) {
  const repository = {
    list: vi.fn(async () => []),
    find: vi.fn(async () => stored),
    save: vi.fn(async (canvas: LeanCanvas) => void (stored = canvas)),
    remove: vi.fn(async () => {}),
  };
  const onCreate = vi.fn();
  return { repository, onCreate, store: createCanvasStore({ source, onCreate, repository }) };
}

const settle = () => vi.advanceTimersByTimeAsync(0);
const rename = (title: string) => (current: CanvasContent) => ({ ...current, title });

beforeEach(() => vi.useFakeTimers({ now: NOW }));
afterEach(() => vi.useRealTimers());

describe("a new canvas", () => {
  it("is not saved when nothing is written, even if the frame changes", async () => {
    const { store, repository, onCreate } = setup({ kind: "blank" });
    const unsubscribe = store.subscribe(() => {});
    await settle();
    store.update((current) => ({ ...current, frame: "gold" }));
    unsubscribe();
    await vi.runAllTimersAsync();
    expect(store.getSnapshot().canvas?.frame).toBe("gold");
    expect(repository.save).not.toHaveBeenCalled();
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("gets its id once, on the first text", async () => {
    const { store, onCreate } = setup({ kind: "blank" });
    store.subscribe(() => {});
    await settle();
    store.update(rename("a"));
    store.update(rename("ab"));
    expect(onCreate).toHaveBeenCalledTimes(1);
    expect(onCreate).toHaveBeenCalledWith(store.getSnapshot().canvas?.id);
  });

  it("starts from a template, saved on the first edit", async () => {
    const { store, repository } = setup({ kind: "template", id: "shop" });
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().canvas?.frame).toBe("gold");
    expect(repository.save).not.toHaveBeenCalled();
    store.update((current) => ({ ...current, frame: "oak" }));
    await vi.runAllTimersAsync();
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it("is missing for an unknown template", async () => {
    const { store } = setup({ kind: "template", id: "unknown" });
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().status).toBe("missing");
  });
});

describe("a saved canvas", () => {
  const source: CanvasSource = { kind: "saved", id: saved.id };

  it("records only the opening time when opened", async () => {
    const { store, repository } = setup(source, saved);
    store.subscribe(() => {});
    await settle();
    expect(repository.save).toHaveBeenCalledExactlyOnceWith({ ...saved, lastOpenedAt: NOW.toISOString() });
  });

  it("is missing when it does not exist", async () => {
    const { store, repository } = setup(source);
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().status).toBe("missing");
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("ignores changes until it is loaded", () => {
    const { store, repository } = setup(source, saved);
    store.update(rename("a"));
    vi.runAllTimers();
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("saves once, 500ms after input stops", async () => {
    const { store, repository } = setup(source, saved);
    store.subscribe(() => {});
    await settle();
    repository.save.mockClear();
    store.update(rename("a"));
    vi.advanceTimersByTime(SAVE_DELAY_MS - 1);
    store.update(rename("ab"));
    vi.advanceTimersByTime(SAVE_DELAY_MS - 1);
    expect(repository.save).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(repository.save).toHaveBeenCalledTimes(1);
    expect(repository.save.mock.lastCall?.[0]).toMatchObject({ title: "ab", updatedAt: store.getSnapshot().canvas?.updatedAt });
  });

  it("saves pending changes on leave", async () => {
    const { store, repository } = setup(source, saved);
    const unsubscribe = store.subscribe(() => {});
    await settle();
    repository.save.mockClear();
    store.update(rename("a"));
    unsubscribe();
    await vi.runAllTimersAsync();
    expect(repository.save).toHaveBeenCalledTimes(1);
  });

  it("shows changes made elsewhere when it is shown again", async () => {
    const { store, repository } = setup(source, saved);
    store.subscribe(() => {})();
    await settle();
    await repository.save({ ...saved, title: "別名" });
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().canvas?.title).toBe("別名");
  });

  it("keeps input that could not be saved", async () => {
    const { store, repository } = setup(source, saved);
    const unsubscribe = store.subscribe(() => {});
    await settle();
    repository.save.mockRejectedValue(new Error("QuotaExceededError"));
    store.update(rename("未保存"));
    unsubscribe();
    await settle();
    expect(getToasts()).toMatchObject([{ kind: "error" }]);
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().canvas?.title).toBe("未保存");
  });
});
