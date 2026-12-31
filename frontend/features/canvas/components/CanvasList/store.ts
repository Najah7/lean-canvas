import type { ListedCanvas, ListView, SortKey } from "@/features/canvas/models/canvasList";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { MAX_TITLE_LENGTH } from "@/features/canvas/models/limits";
import { i18n } from "@/i18n";
import { toast } from "@/shared/notification/toast";
import { isTooLong } from "@/shared/models/textLength";
import { localViewStorage, type ViewStorage } from "./viewStorage";

/** Each resolves after the list shows the result. */
export type CanvasListOperations = {
  rename(id: string, title: string): Promise<CanvasFailure | null>;
  remove(id: string): Promise<CanvasFailure | null>;
  restore(id: string): Promise<CanvasFailure | null>;
};

export type CanvasListState = {
  view: ListView;
  search: string;
  /** The search the list is read with, which follows the input once typing pauses. */
  appliedSearch: string;
  sort: SortKey;
  deleted: ListedCanvas | null;
};

export const LOADING: CanvasListState = {
  view: "picture",
  search: "",
  appliedSearch: "",
  sort: "opened",
  deleted: null,
};

// Every applied search is a request.
export const SEARCH_DELAY_MS = 300;

type Options = {
  operations: CanvasListOperations;
  onFailure: (failure: CanvasFailure) => void;
  viewStorage?: ViewStorage;
};

export function createCanvasListStore({ operations, onFailure, viewStorage = localViewStorage }: Options) {
  let state = LOADING;
  // Advances when the undo bar is dismissed, so that a slow delete cannot bring it back.
  let undoEpoch = 0;
  let searchTimer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function set(change: Partial<CanvasListState>) {
    state = { ...state, ...change };
    listeners.forEach((listener) => listener());
  }

  function dismissUndo() {
    undoEpoch++;
    if (state.deleted) set({ deleted: null });
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    state = { ...state, view: viewStorage.load() };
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

  function setSearch(search: string) {
    dismissUndo();
    set({ search });
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => set({ appliedSearch: search }), SEARCH_DELAY_MS);
  }

  function setSort(sort: SortKey) {
    dismissUndo();
    set({ sort });
  }

  async function rename(canvas: ListedCanvas, title: string) {
    const next = title.trim();
    if (next === canvas.title.trim()) return;
    dismissUndo();
    if (next === "") return;
    if (isTooLong(next, MAX_TITLE_LENGTH)) {
      toast.error(i18n("canvas.list.titleTooLong", "ja")(MAX_TITLE_LENGTH));
      return;
    }
    const failure = await operations.rename(canvas.id, next);
    if (failure) onFailure(failure);
  }

  async function remove(canvas: ListedCanvas) {
    dismissUndo();
    const epoch = undoEpoch;
    const failure = await operations.remove(canvas.id);
    if (failure) onFailure(failure);
    else if (epoch === undoEpoch) set({ deleted: canvas });
  }

  /** Resolves to the id of the restored canvas, or null when nothing was restored. */
  async function undo(): Promise<string | null> {
    const { deleted } = state;
    if (!deleted) return null;
    dismissUndo();
    const epoch = undoEpoch;
    const failure = await operations.restore(deleted.id);
    if (!failure) return deleted.id;
    onFailure(failure);
    if (epoch === undoEpoch) set({ deleted });
    return null;
  }

  return { subscribe, getSnapshot: () => state, setView, setSearch, setSort, rename, remove, undo, dismissUndo };
}
