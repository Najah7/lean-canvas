import type { CanvasContent } from "@/features/canvas/models/canvas";
import { isSameSource, type CanvasSource } from "./source";

// The input of someone who is not signed in. It stays in the tab, so that signing in does not lose it.
const KEY = "canvasDraft";

type Draft = { source: CanvasSource; content: CanvasContent; saveAfterSignIn: boolean };

export function writeDraft(draft: Draft) {
  try {
    sessionStorage.setItem(KEY, JSON.stringify(draft));
  } catch {
    // Without storage the input is still on screen, and leaving the page warns about it.
  }
}

export function readDraft(source: CanvasSource): Draft | undefined {
  try {
    const draft = JSON.parse(sessionStorage.getItem(KEY) ?? "null") as Draft | null;
    return draft && isSameSource(draft.source, source) ? draft : undefined;
  } catch {
    return undefined;
  }
}

export function removeDraft() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing was written either.
  }
}
