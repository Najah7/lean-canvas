import { localDraftStorage, type DraftStorage } from "./storage";
import { emptyCanvas, type LeanCanvas } from "@/features/canvas/models/canvas";

export const SAVE_DELAY_MS = 500;

type Options = {
  storage?: DraftStorage;
};

export function createDraftStore({ storage = localDraftStorage }: Options = {}) {
  let canvas: LeanCanvas | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function getSnapshot(): LeanCanvas {
    // The server has no localStorage, so load on first read, not on store creation.
    if (canvas === null) {
      canvas = storage.load() ?? emptyCanvas(new Date().toISOString());
    }
    return canvas;
  }

  function flush() {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    storage.save(getSnapshot());
  }

  function update(change: (current: LeanCanvas) => LeanCanvas) {
    canvas = { ...change(getSnapshot()), updatedAt: new Date().toISOString() };
    clearTimeout(timer);
    timer = setTimeout(flush, SAVE_DELAY_MS);
    listeners.forEach((listener) => listener());
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const target = typeof window === "undefined" ? null : window;
    target?.addEventListener("pagehide", flush);
    return () => {
      // In-app navigation does not fire pagehide, so also save on unsubscribe.
      flush();
      listeners.delete(listener);
      target?.removeEventListener("pagehide", flush);
    };
  }

  return { getSnapshot, subscribe, update, flush };
}
