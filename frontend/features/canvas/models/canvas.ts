import type { CanvasResponse } from "@/generated/orval/model";
import { BLOCKS } from "@/shared/data/blocks";

export type LeanCanvas = CanvasResponse;
export type CanvasContent = Pick<LeanCanvas, "title" | "frame" | "blocks">;
export type Frame = CanvasContent["frame"];

export function contentOf({ title, frame, blocks }: CanvasContent): CanvasContent {
  return { title, frame, blocks };
}

export function emptyContent(): CanvasContent {
  return {
    title: "",
    blocks: {
      problem: "",
      customerSegments: "",
      uniqueValueProposition: "",
      solution: "",
      channels: "",
      revenueStreams: "",
      costStructure: "",
      keyMetrics: "",
      unfairAdvantage: "",
      existingAlternatives: "",
      earlyAdopters: "",
      highLevelConcept: "",
    },
    frame: "walnut",
  };
}

export function createCanvas(content: CanvasContent, now: string): LeanCanvas {
  return { ...content, id: crypto.randomUUID(), createdAt: now, updatedAt: now, lastOpenedAt: now };
}

export function isBlank(value: string): boolean {
  return value.trim() === "";
}

export function displayTitle(title: string, untitled: string): string {
  return isBlank(title) ? untitled : title;
}

export function countEmptyBlocks({ blocks }: Pick<CanvasContent, "blocks">): number {
  return BLOCKS.filter(({ key }) => isBlank(blocks[key])).length;
}

export function hasText({ title, blocks }: CanvasContent): boolean {
  return [title, ...Object.values(blocks)].some((value) => !isBlank(value));
}
