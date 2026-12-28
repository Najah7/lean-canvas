import { FRAMES } from "@/features/canvas/data/frames";
import { emptyContent, type CanvasContent, type LeanCanvas } from "@/features/canvas/models/canvas";
import type { BlockKey } from "@/shared/models/block";

export const STORED_VERSION = 2;
const DRAFT_VERSION = 1;

export type Draft = { content: CanvasContent; updatedAt: string };

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isDate(value: unknown): value is string {
  return typeof value === "string" && !Number.isNaN(Date.parse(value));
}

function parseJson(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function parseContent(data: Record<string, unknown>): CanvasContent | null {
  if (!isRecord(data.blocks)) return null;
  const content = emptyContent();

  for (const key of ["title", "existingAlternatives", "earlyAdopters", "highLevelConcept"] as const) {
    const value = data[key];
    if (typeof value !== "string") return null;
    content[key] = value;
  }
  for (const key of Object.keys(content.blocks) as BlockKey[]) {
    const value = data.blocks[key];
    if (typeof value !== "string") return null;
    content.blocks[key] = value;
  }
  const frame = FRAMES.find(({ key }) => key === data.frame);
  if (!frame) return null;
  content.frame = frame.key;

  return content;
}

function parseCanvas(data: unknown): LeanCanvas | null {
  if (!isRecord(data) || !isRecord(data.owner)) return null;
  const content = parseContent(data);
  const { id, owner, createdAt, updatedAt, lastOpenedAt } = data;
  if (!content || typeof id !== "string" || id === "") return null;
  if (typeof owner.name !== "string" || typeof owner.isMe !== "boolean") return null;
  if (!isDate(createdAt) || !isDate(updatedAt) || !isDate(lastOpenedAt)) return null;

  return {
    ...content,
    id,
    owner: { name: owner.name, isMe: owner.isMe },
    createdAt,
    updatedAt,
    lastOpenedAt,
  };
}

export function parseStored(raw: string): LeanCanvas[] | null {
  const data = parseJson(raw);
  if (!isRecord(data) || data.version !== STORED_VERSION || !Array.isArray(data.canvases)) return null;
  const canvases = data.canvases.map(parseCanvas);
  return canvases.every((canvas) => canvas !== null) ? canvases : null;
}

export function parseDraft(raw: string): Draft | null {
  const data = parseJson(raw);
  if (!isRecord(data) || data.version !== DRAFT_VERSION) return null;
  const content = parseContent(data);
  if (!content) return null;
  return { content, updatedAt: isDate(data.updatedAt) ? data.updatedAt : new Date().toISOString() };
}
