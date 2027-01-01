import type { CanvasContent, CanvasField } from "@/features/canvas/models/canvas";
import { BLOCKS } from "@/shared/data/blocks";
import { isTooLong } from "@/shared/models/textLength";

// The backend rejects what is longer, so these must match its limits.
export const MAX_TITLE_LENGTH = 100;
export const MAX_BLOCK_LENGTH = 500;
export const MAX_SUB_FIELD_LENGTH = 150;

export type TooLongField = { field: Exclude<CanvasField, "frame">; name?: string; max: number };

/** The first field that is too long to be saved. The title has no name here, as it is not a block. */
export function findTooLongField({ title, kind, blocks }: CanvasContent): TooLongField | undefined {
  const fields: (TooLongField & { value: string })[] = [
    { field: "title", value: title, max: MAX_TITLE_LENGTH },
    ...BLOCKS[kind].flatMap(({ key, name, sub }) => [
      { field: key, name, value: blocks[key], max: MAX_BLOCK_LENGTH },
      ...(sub ? [{ field: sub.key, name: sub.label, value: blocks[sub.key], max: MAX_SUB_FIELD_LENGTH }] : []),
    ]),
  ];
  const found = fields.find(({ value, max }) => isTooLong(value, max));
  return found && { field: found.field, name: found.name, max: found.max };
}

export function title2fittingTitle(title: string): string {
  return [...title].slice(0, MAX_TITLE_LENGTH).join("");
}
