import { TEMPLATES } from "@/features/canvas/data/templates";
import {
  createCanvas,
  emptyContent,
  hasText,
  type CanvasChange,
  type CanvasContent,
  type LeanCanvas,
} from "@/features/canvas/models/canvas";
import { localCanvasRepository, type CanvasRepository } from "@/features/canvas/storage/repository";
import { loadDisplayName } from "@/shared/account/profile";
import { toast } from "@/shared/notification/toast";
import { i18n } from "./i18n";
import type { CanvasSource } from "./source";

export const SAVE_DELAY_MS = 500;

export type EditorState =
  | { status: "loading" | "missing"; canvas: null }
  | { status: "ready"; canvas: LeanCanvas };

export const LOADING: EditorState = { status: "loading", canvas: null };
const MISSING: EditorState = { status: "missing", canvas: null };

type Options = {
  source: CanvasSource;
  /** Called on the first written text, when a new canvas starts to exist. */
  onCreate: (id: string) => void;
  repository?: CanvasRepository;
};

export type CanvasStore = ReturnType<typeof createCanvasStore>;

function initialContent(source: CanvasSource): CanvasContent | undefined {
  if (source.kind === "blank") return emptyContent();
  return TEMPLATES.find(({ id }) => id === source.id)?.content;
}

export function createCanvasStore({ source, onCreate, repository = localCanvasRepository }: Options) {
  let state = LOADING;
  let savedId = source.kind === "saved" ? source.id : null;
  let unsaved = false;
  let openings = 0;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function set(next: EditorState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  async function save(canvas: LeanCanvas) {
    try {
      await repository.save(canvas);
      if (state.canvas === canvas) unsaved = false;
    } catch {
      // The input stays on screen, so notify instead of rethrowing.
      toast.error(i18n("ja", "saveFailed"));
    }
  }

  function flush() {
    if (timer === undefined) return;
    clearTimeout(timer);
    timer = undefined;
    if (state.canvas) void save(state.canvas);
  }

  async function read(): Promise<LeanCanvas | null> {
    const now = new Date().toISOString();
    if (savedId !== null) {
      const found = await repository.find(savedId).catch(() => null);
      return found && { ...found, lastOpenedAt: now };
    }
    const content = initialContent(source);
    return content ? createCanvas(content, await loadDisplayName(), now) : null;
  }

  async function open() {
    // Reloading would discard input that could not be saved.
    if (unsaved) return;
    const opening = ++openings;
    const canvas = await read();
    if (opening !== openings || unsaved) return;
    set(canvas ? { status: "ready", canvas } : MISSING);
    if (canvas && savedId !== null) void save(canvas);
  }

  function update(change: CanvasChange) {
    if (!state.canvas) return;
    const canvas = { ...state.canvas, ...change(state.canvas), updatedAt: new Date().toISOString() };
    set({ status: "ready", canvas });
    if (savedId === null) {
      // Choosing a frame alone must not leave an empty canvas in the list.
      if (!hasText(canvas)) return;
      savedId = canvas.id;
      onCreate(canvas.id);
    }
    unsaved = true;
    clearTimeout(timer);
    timer = setTimeout(flush, SAVE_DELAY_MS);
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const target = typeof window === "undefined" ? null : window;
    target?.addEventListener("pagehide", flush);
    // Next.js keeps hidden pages alive, and the list may have changed this canvas meanwhile.
    void open();
    return () => {
      // In-app navigation does not fire pagehide, so also save on unsubscribe.
      flush();
      listeners.delete(listener);
      target?.removeEventListener("pagehide", flush);
    };
  }

  return { getSnapshot: () => state, getSavedId: () => savedId, subscribe, update };
}
