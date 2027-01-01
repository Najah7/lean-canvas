import type { CanvasContent } from "@/features/canvas/models/canvas";
import { getExpiring, removeExpiring, setExpiring } from "@/shared/storage/expiringStorage";
import { isSameSource, type CanvasSource } from "./source";

// The input of someone who is not signed in. It stays in the browser, so that signing in does not lose it.
// All tabs share it, so the last one written wins.
const KEY = "canvasDraft";

type Draft = { source: CanvasSource; content: CanvasContent; saveAfterSignIn: boolean };

/** Tells whether the draft could be kept. */
export function writeDraft(draft: Draft): boolean {
  try {
    setExpiring(KEY, draft);
    return true;
  } catch {
    // Without storage the input is still on screen, and leaving the page warns about it.
    return false;
  }
}

export function readDraft(source: CanvasSource): Draft | undefined {
  try {
    const draft = getExpiring<Draft>(KEY);
    return draft && isSameSource(draft.source, source) ? draft : undefined;
  } catch {
    return undefined;
  }
}

/** Leaves the draft of another source, which may belong to another tab. */
export function removeDraft(source: CanvasSource) {
  try {
    if (readDraft(source)) removeExpiring(KEY);
  } catch {
    // Nothing was written either.
  }
}
