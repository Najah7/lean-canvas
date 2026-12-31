import { describe, expect, it } from "vitest";
import { TEMPLATES } from "@/features/canvas/data/templates";
import { emptyContent } from "./canvas";
import { findTooLongField, title2fittingTitle } from "./limits";

const content = emptyContent();
const withBlocks = (blocks: Partial<typeof content.blocks>) => ({
  ...content,
  blocks: { ...content.blocks, ...blocks },
});

describe("findTooLongField", () => {
  it("accepts the longest values, counted in characters", () => {
    const longest = {
      ...withBlocks({ problem: "😀".repeat(500), earlyAdopters: "あ".repeat(150) }),
      title: "あ".repeat(100),
    };
    expect(findTooLongField(longest)).toBeUndefined();
  });

  it("finds a title", () => {
    expect(findTooLongField({ ...content, title: "a".repeat(101) })).toEqual({ field: "title", max: 100 });
  });

  it("finds a block with its name", () => {
    expect(findTooLongField(withBlocks({ solution: "a".repeat(501) }))).toEqual({
      field: "solution",
      name: "ソリューション",
      max: 500,
    });
  });

  it("finds a sub field, which has a shorter limit", () => {
    expect(findTooLongField(withBlocks({ highLevelConcept: "a".repeat(151) }))).toEqual({
      field: "highLevelConcept",
      name: "ハイレベルコンセプト",
      max: 150,
    });
  });

  it.each(TEMPLATES)("accepts the template $id", (template) => {
    expect(findTooLongField(template.content)).toBeUndefined();
  });
});

describe("title2fittingTitle", () => {
  it("cuts between characters", () => {
    expect(title2fittingTitle("😀".repeat(101))).toBe("😀".repeat(100));
  });
});
