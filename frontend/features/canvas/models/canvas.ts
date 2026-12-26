import { BLOCKS } from "@/shared/data/blocks";
import type { BlockKey } from "@/shared/models/block";

export type Frame = "walnut" | "gold" | "oak";

export type LeanCanvas = {
  version: 1;
  title: string;
  blocks: Record<BlockKey, string>;
  existingAlternatives: string;
  earlyAdopters: string;
  highLevelConcept: string;
  frame: Frame;
  updatedAt: string;
};

export function emptyCanvas(updatedAt: string): LeanCanvas {
  return {
    version: 1,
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
    },
    existingAlternatives: "",
    earlyAdopters: "",
    highLevelConcept: "",
    frame: "walnut",
    updatedAt,
  };
}

export function isBlank(value: string): boolean {
  return value.trim() === "";
}

export function countEmptyBlocks(canvas: LeanCanvas): number {
  return BLOCKS.filter(({ key }) => isBlank(canvas.blocks[key])).length;
}
