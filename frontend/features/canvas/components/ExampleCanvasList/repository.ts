import { emptyContent, type LeanCanvas } from "@/features/canvas/models/canvas";
import type { CanvasRepository } from "@/features/canvas/storage/repository";
import { BLOCKS } from "@/shared/data/blocks";
import type { ExampleEntry } from "./data";

function toCanvas({ title, frame, owner, daysAgo, time, filled }: ExampleEntry, index: number): LeanCanvas {
  const [hour, minute] = time.split(":").map(Number);
  const date = new Date();
  date.setDate(date.getDate() - daysAgo);
  date.setHours(hour, minute, 0, 0);
  const openedAt = date.toISOString();

  const content = { ...emptyContent(), title, frame };
  for (const block of BLOCKS) {
    if (filled.includes(block.number)) content.blocks[block.key] = block.prompt;
  }

  const isMe = owner === "me";
  return {
    ...content,
    id: `example-${index + 1}`,
    owner: { name: isMe ? "" : owner, isMe },
    createdAt: openedAt,
    updatedAt: openedAt,
    lastOpenedAt: openedAt,
  };
}

export function createExampleRepository(entries: readonly ExampleEntry[]): CanvasRepository {
  let canvases: LeanCanvas[] | null = null;
  // Built on first use, because the dates depend on the device's today.
  const read = () => (canvases ??= entries.map(toCanvas));

  return {
    async list() {
      return read();
    },
    async find(id) {
      return read().find((canvas) => canvas.id === id) ?? null;
    },
    async save(canvas) {
      const rest = read().filter(({ id }) => id !== canvas.id);
      canvases = [...rest, canvas];
    },
    async remove(id) {
      canvases = read().filter((canvas) => canvas.id !== id);
    },
  };
}
