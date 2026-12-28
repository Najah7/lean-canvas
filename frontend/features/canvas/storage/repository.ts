import { createCanvas, hasText, type LeanCanvas } from "@/features/canvas/models/canvas";
import { parseDraft, parseStored, STORED_VERSION } from "./parse";

export const DATA_KEY = "lean-canvas:data";
export const BROKEN_KEY = "lean-canvas:broken";
export const DRAFT_KEY = "lean-canvas:draft";

/** Promises so that this can be swapped for an API. They reject when the storage is unavailable or full. */
export type CanvasRepository = {
  list(): Promise<LeanCanvas[]>;
  find(id: string): Promise<LeanCanvas | null>;
  save(canvas: LeanCanvas): Promise<void>;
  remove(id: string): Promise<void>;
};

function write(canvases: LeanCanvas[]) {
  window.localStorage.setItem(DATA_KEY, JSON.stringify({ version: STORED_VERSION, canvases }));
}

function readStored(): LeanCanvas[] {
  const raw = window.localStorage.getItem(DATA_KEY);
  if (raw === null) return [];
  const canvases = parseStored(raw);
  if (canvases) return canvases;
  // If this copy fails it throws, which keeps callers from overwriting the only copy.
  window.localStorage.setItem(BROKEN_KEY, raw);
  window.localStorage.removeItem(DATA_KEY);
  return [];
}

function importDraft(canvases: LeanCanvas[]): LeanCanvas[] {
  const raw = window.localStorage.getItem(DRAFT_KEY);
  const draft = raw === null ? null : parseDraft(raw);
  if (!draft || !hasText(draft.content)) return canvases;

  const next = [...canvases, createCanvas(draft.content, "", draft.updatedAt)];
  try {
    write(next);
  } catch {
    // Keep the draft and retry on a later read; the stored canvases are still readable.
    return canvases;
  }
  window.localStorage.removeItem(DRAFT_KEY);
  return next;
}

const read = () => importDraft(readStored());

/**
 * Each function touches localStorage before its first await,
 * so that a save started on pagehide completes before the page is gone.
 */
export const localCanvasRepository: CanvasRepository = {
  async list() {
    return read();
  },
  async find(id) {
    return read().find((canvas) => canvas.id === id) ?? null;
  },
  async save(canvas) {
    // Reads again right before writing, so that canvases written in other tabs survive.
    const canvases = read();
    const exists = canvases.some(({ id }) => id === canvas.id);
    write(exists ? canvases.map((item) => (item.id === canvas.id ? canvas : item)) : [...canvases, canvas]);
  },
  async remove(id) {
    write(read().filter((canvas) => canvas.id !== id));
  },
};
