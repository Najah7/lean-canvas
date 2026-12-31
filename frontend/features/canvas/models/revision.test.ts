import { describe, expect, it } from "vitest";
import { emptyContent, type CanvasContent } from "./canvas";
import { changesBetween, revisions2versions, type Revision } from "./revision";

const content = (blocks: Partial<CanvasContent["blocks"]>, title = ""): CanvasContent => ({
  ...emptyContent(),
  blocks: { ...emptyContent().blocks, ...blocks },
  title,
});

const revision = (id: string, title: string): Revision => ({
  id,
  canvasId: "canvas-id",
  createdAt: "2026-12-29T00:00:00Z",
  content: content({}, title),
});

const canvas = { ...emptyContent(), id: "canvas-id", updatedAt: "2026-12-30T00:00:00Z", title: "now" };

describe("revisions2versions", () => {
  it.each([
    {
      name: "the newest revision holds the canvas",
      input: [revision("a", "now"), revision("b", "old")],
      output: ["a*", "b"],
    },
    { name: "only the title differs", input: [revision("a", "before")], output: ["current*", "a"] },
    { name: "no revision", input: [], output: ["current*"] },
  ])("$name", ({ input, output }) => {
    // Act
    const versions = revisions2versions(input, canvas);

    // Assert
    expect(versions.map(({ key, current }) => (current ? `${key}*` : key))).toEqual(output);
  });

  it("gives each version the content of the one before it", () => {
    // Arrange
    const input = [revision("b", "newer"), revision("a", "older")];

    // Act
    const versions = revisions2versions(input, canvas);

    // Assert
    expect(versions.map(({ previous }) => previous?.title ?? null)).toEqual(["newer", "older", null]);
  });
});

describe("changesBetween", () => {
  it.each([
    {
      name: "a sub field counts as its block",
      input: [content({}), content({ existingAlternatives: "x", keyMetrics: "y" })],
      output: { blocks: ["problem", "keyMetrics"], title: false, frame: false },
    },
    {
      name: "a new title",
      input: [content({}, "a"), content({}, "b")],
      output: { blocks: [], title: true, frame: false },
    },
    {
      name: "the first version",
      input: [null, content({ channels: "x" }, "b")],
      output: { blocks: ["channels"], title: false, frame: false },
    },
  ])("$name", ({ input: [previous, next], output }) => {
    // Act
    const changes = changesBetween(previous, next!);

    // Assert
    expect(changes).toEqual(output);
  });
});
