import { BLOCKS } from "@/shared/data/blocks";
import type { BlockKey, SubFieldKey } from "@/shared/models/block";

export type Frame = "walnut" | "gold" | "oak";

export type CanvasContent = {
  title: string;
  blocks: Record<BlockKey, string>;
  frame: Frame;
} & Record<SubFieldKey, string>;

export type LeanCanvas = CanvasContent & {
  id: string;
  owner: { name: string; isMe: boolean };
  createdAt: string;
  updatedAt: string;
  lastOpenedAt: string;
};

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
    },
    existingAlternatives: "",
    earlyAdopters: "",
    highLevelConcept: "",
    frame: "walnut",
  };
}

export function createCanvas(content: CanvasContent, ownerName: string, now: string): LeanCanvas {
  return {
    ...content,
    id: crypto.randomUUID(),
    owner: { name: ownerName, isMe: true },
    createdAt: now,
    updatedAt: now,
    lastOpenedAt: now,
  };
}

export function isBlank(value: string): boolean {
  return value.trim() === "";
}

export function countEmptyBlocks({ blocks }: Pick<CanvasContent, "blocks">): number {
  return BLOCKS.filter(({ key }) => isBlank(blocks[key])).length;
}

export function hasText(content: CanvasContent): boolean {
  return [
    content.title,
    content.existingAlternatives,
    content.earlyAdopters,
    content.highLevelConcept,
    ...Object.values(content.blocks),
  ].some((value) => !isBlank(value));
}

export type CanvasChange = (current: CanvasContent) => CanvasContent;
