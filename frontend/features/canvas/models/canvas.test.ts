import { describe, expect, it } from "vitest";
import { countEmptyBlocks, emptyCanvas } from "./canvas";

describe("countEmptyBlocks", () => {
  it("is 9 initially", () => {
    expect(countEmptyBlocks(emptyCanvas(""))).toBe(9);
  });

  it("treats whitespace-only input as empty", () => {
    const canvas = emptyCanvas("");
    canvas.blocks.problem = " 　\n\t";
    expect(countEmptyBlocks(canvas)).toBe(9);
  });

  it("ignores sub fields and the business name", () => {
    const canvas = emptyCanvas("");
    canvas.title = "名前";
    canvas.existingAlternatives = "代替品";
    canvas.earlyAdopters = "人";
    canvas.highLevelConcept = "概念";
    expect(countEmptyBlocks(canvas)).toBe(9);
  });

  it("is 0 when every block is filled", () => {
    const canvas = emptyCanvas("");
    for (const key of Object.keys(canvas.blocks) as (keyof typeof canvas.blocks)[]) {
      canvas.blocks[key] = "a";
    }
    expect(countEmptyBlocks(canvas)).toBe(0);
  });
});
