import { emptyContent, type LeanCanvas } from "@/features/canvas/models/canvas";
import { BLOCKS } from "@/shared/data/blocks";
import type { ExampleEntry } from "./data";

export function entry2canvas({ title, frame, daysAgo, time, filled }: ExampleEntry, index: number): LeanCanvas {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  const openedAt = date.toISOString();

  const content = { ...emptyContent(), title, frame };
  for (const block of BLOCKS) {
    if (filled.includes(block.number)) content.blocks[block.key] = block.prompt;
  }

  return { ...content, id: `example-${index + 1}`, createdAt: openedAt, updatedAt: openedAt, lastOpenedAt: openedAt };
}
