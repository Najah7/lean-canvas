import type { CanvasPatchRequest, CanvasResponse } from "@/generated/orval/model";
import { BLOCKS } from "@/shared/data/blocks";
import type { CanvasKind } from "@/shared/models/block";

export type Canvas = CanvasResponse;
export type CanvasContent = Pick<Canvas, "title" | "kind" | "frame" | "blocks">;
export type Frame = CanvasContent["frame"];
export type CanvasField = "title" | "frame" | keyof CanvasContent["blocks"];
export type CanvasPatch = CanvasPatchRequest;

export function canvas2content({ title, kind, frame, blocks }: CanvasContent): CanvasContent {
  return { title, kind, frame, blocks };
}

export function content2patch({ title, frame, blocks }: CanvasContent, fields: Iterable<CanvasField>): CanvasPatch {
  const patch: CanvasPatch = {};
  for (const field of fields) {
    if (field === "title") patch.title = title;
    else if (field === "frame") patch.frame = frame;
    else patch.blocks = { ...patch.blocks, [field]: blocks[field] };
  }
  return patch;
}

export function emptyContent(kind: CanvasKind = "lean"): CanvasContent {
  return {
    title: "",
    kind,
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
      keyPartners: "",
      keyActivities: "",
      keyResources: "",
      customerRelationships: "",
    },
    frame: "walnut",
  };
}

export function createCanvas(content: CanvasContent, now: string): Canvas {
  return { ...content, id: crypto.randomUUID(), createdAt: now, updatedAt: now, lastOpenedAt: now };
}

export function isBlank(value: string): boolean {
  return value.trim() === "";
}

export function title2displayTitle(title: string, untitled: string): string {
  return isBlank(title) ? untitled : title;
}

export function countEmptyBlocks({ kind, blocks }: Pick<CanvasContent, "kind" | "blocks">): number {
  return BLOCKS[kind].filter(({ key }) => isBlank(blocks[key])).length;
}

export function hasText({ title, blocks }: CanvasContent): boolean {
  return [title, ...Object.values(blocks)].some((value) => !isBlank(value));
}
