import { describe, expect, it, vi } from "vitest";
import { createListStore } from "./store";
import { createCanvas, emptyContent, type LeanCanvas } from "@/features/canvas/models/canvas";
import { queryCanvases, type ListView } from "@/features/canvas/models/canvasList";
import type { CanvasRepository } from "@/features/canvas/storage/repository";

const OPENED = "2026-01-01T00:00:00.000Z";

function canvas(id: string): LeanCanvas {
  return { ...createCanvas({ ...emptyContent(), title: id }, "", OPENED), id };
}

function fakeRepository(initial: LeanCanvas[]) {
  let stored = initial;
  return {
    list: vi.fn(async () => [...stored]),
    find: vi.fn(async (id: string) => stored.find((item) => item.id === id) ?? null),
    save: vi.fn(async (next: LeanCanvas) => {
      stored = [...stored.filter(({ id }) => id !== next.id), next];
    }),
    remove: vi.fn(async (id: string) => {
      stored = stored.filter((item) => item.id !== id);
    }),
  } satisfies CanvasRepository;
}

async function setup(initial = [canvas("a"), canvas("b"), canvas("c")]) {
  const repository = fakeRepository(initial);
  const onError = vi.fn();
  const viewStorage = { load: vi.fn((): ListView => "row"), save: vi.fn() };
  const store = createListStore({ repository, onError, viewStorage, loadName: async () => "name" });
  const unsubscribe = store.subscribe(() => {});
  await vi.waitFor(() => expect(store.getSnapshot().canvases).not.toBeNull());
  return { repository, onError, viewStorage, store, unsubscribe };
}

const shown = (store: ReturnType<typeof createListStore>) =>
  queryCanvases(store.getSnapshot().canvases ?? [], {
    search: "",
    author: "all",
    sort: "opened",
    untitled: "",
  });

const ids = (store: ReturnType<typeof createListStore>) => shown(store).map(({ id }) => id);

describe("list store", () => {
  it("loads the canvases, the display name and the saved view", async () => {
    const { store } = await setup();
    expect(store.getSnapshot()).toMatchObject({ displayName: "name", view: "row" });
    expect(ids(store)).toEqual(["a", "b", "c"]);
  });

  it("renames on top of the latest content without touching lastOpenedAt", async () => {
    const { store, repository } = await setup();
    await repository.save({ ...canvas("a"), createdAt: OPENED, earlyAdopters: "from another tab" });
    await store.rename("a", "  new name ");
    const renamed = shown(store).find(({ id }) => id === "a");
    expect(renamed).toMatchObject({ title: "new name", earlyAdopters: "from another tab", lastOpenedAt: OPENED });
    expect(renamed?.updatedAt).not.toBe(OPENED);
  });

  it("ignores a blank name", async () => {
    const { store, repository } = await setup();
    await store.rename("a", "   ");
    expect(repository.save).not.toHaveBeenCalled();
  });

  it("does not bring back a canvas that was removed elsewhere", async () => {
    const { store, repository } = await setup();
    await repository.remove("a");
    await store.rename("a", "new");
    expect(repository.save).not.toHaveBeenCalled();
    expect(ids(store)).toEqual(["b", "c"]);
  });

  it("restores the latest content and the order on undo", async () => {
    const { store, repository } = await setup();
    await repository.save({ ...canvas("b"), createdAt: shown(store)[1].createdAt, earlyAdopters: "latest" });
    const before = shown(store).map(({ id }) => id);
    await store.remove("b");
    expect(ids(store)).toEqual(["a", "c"]);
    expect(store.getSnapshot().deleted?.id).toBe("b");

    expect(await store.undo()).toBe(true);
    expect(ids(store)).toEqual(before);
    expect(shown(store)[1].earlyAdopters).toBe("latest");
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("drops the undo on the next operation and when the page is hidden", async () => {
    const { store, unsubscribe } = await setup();
    await store.remove("a");
    store.setView("picture");
    expect(store.getSnapshot().deleted).toBeNull();

    await store.remove("b");
    unsubscribe();
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("keeps the list as stored when removing fails", async () => {
    const { store, repository, onError } = await setup();
    repository.remove.mockRejectedValueOnce(new Error("full"));
    await store.remove("a");
    expect(onError).toHaveBeenCalledTimes(1);
    expect(ids(store)).toEqual(["a", "b", "c"]);
    expect(store.getSnapshot().deleted).toBeNull();
  });

  it("keeps the undo available when restoring fails", async () => {
    const { store, repository, onError } = await setup();
    await store.remove("a");
    repository.save.mockRejectedValueOnce(new Error("full"));
    expect(await store.undo()).toBe(false);
    expect(onError).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().deleted?.id).toBe("a");
  });

  it("keeps the stored title when saving a rename fails", async () => {
    const { store, repository, onError } = await setup();
    repository.save.mockRejectedValueOnce(new Error("full"));
    await store.rename("a", "new");
    expect(onError).toHaveBeenCalledTimes(1);
    expect(shown(store)[0].title).toBe("a");
  });

  it("shows an empty list when loading fails", async () => {
    const repository = fakeRepository([]);
    repository.list.mockRejectedValue(new Error("unavailable"));
    const onError = vi.fn();
    const viewStorage = { load: (): ListView => "picture", save: () => {} };
    const store = createListStore({ repository, onError, viewStorage, loadName: async () => "" });
    store.subscribe(() => {});
    await vi.waitFor(() => expect(store.getSnapshot().canvases).toEqual([]));
    expect(onError).toHaveBeenCalledTimes(1);
  });

  it("ignores a load that finishes after a newer one", async () => {
    const { store, repository } = await setup();
    let resolveOld: (value: LeanCanvas[]) => void = () => {};
    repository.list.mockReturnValueOnce(new Promise((resolve) => (resolveOld = resolve)));
    const old = store.reload();
    await store.reload();
    resolveOld([]);
    await old;
    expect(ids(store)).toEqual(["a", "b", "c"]);
  });
});
