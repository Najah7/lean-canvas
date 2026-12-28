import type { LeanCanvas } from "@/features/canvas/models/canvas";
import type { ListView } from "@/features/canvas/models/canvasList";
import type { CanvasRepository } from "@/features/canvas/storage/repository";
import { loadDisplayName } from "@/shared/account/profile";
import { localViewStorage, type ViewStorage } from "./viewStorage";

export type ListState = {
  /** Null while loading. */
  canvases: readonly LeanCanvas[] | null;
  /** Null while loading: the device time must not be read on the server. */
  now: Date | null;
  displayName: string;
  view: ListView;
  deleted: LeanCanvas | null;
};

export const LOADING: ListState = {
  canvases: null,
  now: null,
  displayName: "",
  view: "picture",
  deleted: null,
};

type Options = {
  repository: CanvasRepository;
  onError: () => void;
  viewStorage?: ViewStorage;
  loadName?: () => Promise<string>;
};

export function createListStore({
  repository,
  onError,
  viewStorage = localViewStorage,
  loadName = loadDisplayName,
}: Options) {
  let state = LOADING;
  let latestLoad = 0;
  // Advances when the undo bar is dismissed, so that a slow delete cannot bring it back.
  let undoEpoch = 0;
  const listeners = new Set<() => void>();

  function set(change: Partial<ListState>) {
    state = { ...state, ...change };
    listeners.forEach((listener) => listener());
  }

  async function reload() {
    const load = ++latestLoad;
    try {
      const [canvases, displayName] = await Promise.all([repository.list(), loadName()]);
      if (load === latestLoad) set({ canvases, displayName, now: new Date() });
    } catch {
      if (load !== latestLoad) return;
      onError();
      set({ canvases: [], now: new Date() });
    }
  }

  function dismissUndo() {
    undoEpoch++;
    if (state.deleted) set({ deleted: null });
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    if (state.canvases === null) state = { ...state, view: viewStorage.load() };
    void reload();
    return () => {
      listeners.delete(listener);
      // The page was left or hidden.
      if (listeners.size === 0) dismissUndo();
    };
  }

  function setView(view: ListView) {
    dismissUndo();
    viewStorage.save(view);
    set({ view });
  }

  async function rename(id: string, title: string) {
    dismissUndo();
    const next = title.trim();
    if (next === "") return;
    try {
      // Read again so that content written in another tab is not overwritten.
      const canvas = await repository.find(id);
      if (canvas) await repository.save({ ...canvas, title: next, updatedAt: new Date().toISOString() });
    } catch {
      onError();
    }
    await reload();
  }

  async function remove(id: string) {
    dismissUndo();
    const epoch = undoEpoch;
    let deleted: LeanCanvas | null = null;
    try {
      const canvas = await repository.find(id);
      if (canvas) {
        await repository.remove(id);
        deleted = canvas;
      }
    } catch {
      onError();
    }
    await reload();
    if (deleted && epoch === undoEpoch) set({ deleted });
  }

  async function undo(): Promise<boolean> {
    const { deleted } = state;
    if (!deleted) return false;
    dismissUndo();
    const epoch = undoEpoch;
    try {
      await repository.save(deleted);
    } catch {
      onError();
      await reload();
      if (epoch === undoEpoch) set({ deleted });
      return false;
    }
    await reload();
    return true;
  }

  return { subscribe, getSnapshot: () => state, reload, setView, rename, remove, undo, dismissUndo };
}
