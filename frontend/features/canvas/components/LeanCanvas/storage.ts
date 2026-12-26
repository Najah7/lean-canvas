/** Draft persistence is isolated here so that it can be swapped for an API. */
import { emptyCanvas, type LeanCanvas } from "@/features/canvas/models/canvas";
import { FRAMES } from "@/features/canvas/data/frames";
import { toast } from "@/shared/notification/toast";
import { ja as t } from "./i18n/ja";

export const DRAFT_KEY = "lean-canvas:draft";

export type DraftStorage = {
  load(): LeanCanvas | null;
  save(canvas: LeanCanvas): void;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

export function parseDraft(raw: string): LeanCanvas | null {
  let data: unknown;
  try {
    data = JSON.parse(raw);
  } catch {
    return null;
  }
  if (!isRecord(data) || data.version !== 1 || !isRecord(data.blocks)) {
    return null;
  }

  const shape = emptyCanvas("");
  const blockKeys = Object.keys(shape.blocks) as (keyof LeanCanvas["blocks"])[];
  const textKeys = [
    "title",
    "existingAlternatives",
    "earlyAdopters",
    "highLevelConcept",
    "updatedAt",
  ] as const;

  for (const key of textKeys) {
    const value = data[key];
    if (typeof value !== "string") return null;
    shape[key] = value;
  }
  for (const key of blockKeys) {
    const value = data.blocks[key];
    if (typeof value !== "string") return null;
    shape.blocks[key] = value;
  }
  const frame = FRAMES.find(({ key }) => key === data.frame);
  if (!frame) return null;
  shape.frame = frame.key;

  return shape;
}

export const localDraftStorage: DraftStorage = {
  load() {
    try {
      const raw = window.localStorage.getItem(DRAFT_KEY);
      return raw === null ? null : parseDraft(raw);
    } catch {
      return null;
    }
  },
  save(canvas) {
    try {
      window.localStorage.setItem(DRAFT_KEY, JSON.stringify(canvas));
    } catch {
      // The input stays on screen, so notify instead of rethrowing.
      toast.error(t.saveFailed);
    }
  },
};
