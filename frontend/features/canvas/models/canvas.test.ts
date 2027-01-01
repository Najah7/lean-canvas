import { describe, expect, it } from "vitest";
import { countEmptyBlocks, title2displayTitle, emptyContent } from "./canvas";

describe("countEmptyBlocks", () => {
  it("is 9 initially", () => {
    expect(countEmptyBlocks(emptyContent())).toBe(9);
  });

  it("counts the blocks of the type of the canvas", () => {
    // Arrange
    const content = emptyContent("business");
    const canvas = { ...content, blocks: { ...content.blocks, keyPartners: "a", problem: "ignored" } };

    // Act
    const count = countEmptyBlocks(canvas);

    // Assert
    expect(count).toBe(8);
  });

  it("treats whitespace-only input as empty", () => {
    const canvas = emptyContent();
    canvas.blocks.problem = " 　\n\t";
    expect(countEmptyBlocks(canvas)).toBe(9);
  });

  it("ignores sub fields and the business name", () => {
    const canvas = emptyContent();
    canvas.title = "名前";
    canvas.blocks.existingAlternatives = "代替品";
    canvas.blocks.earlyAdopters = "人";
    canvas.blocks.highLevelConcept = "概念";
    expect(countEmptyBlocks(canvas)).toBe(9);
  });

  it("is 0 when every block is filled", () => {
    const canvas = emptyContent();
    for (const key of Object.keys(canvas.blocks) as (keyof typeof canvas.blocks)[]) {
      canvas.blocks[key] = "a";
    }
    expect(countEmptyBlocks(canvas)).toBe(0);
  });
});

describe("title2displayTitle", () => {
  it.each([
    ["", "Untitled"],
    [" 　\n", "Untitled"],
    [" shop ", " shop "],
  ])("shows %j as %j", (title, shown) => {
    expect(title2displayTitle(title, "Untitled")).toBe(shown);
  });
});
