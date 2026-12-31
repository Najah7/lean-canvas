import { describe, expect, it } from "vitest";
import { revisions2versions } from "@/features/canvas/models/revision";
import { createExampleHistory } from "./exampleHistory";

const clock = () => new Date(2026, 11, 30, 20, 28);

describe("example history", () => {
  it("keeps every revision as it was, through two reverts in a row", async () => {
    // Arrange
    const sut = createExampleHistory(clock);
    const before = sut.getSnapshot().revisions;

    // Act
    await sut.revert("example-3");
    await sut.revert("example-0");

    // Assert
    const { canvas, revisions } = sut.getSnapshot();
    expect(revisions.slice(2)).toEqual(before);
    expect(canvas.blocks).toEqual(before[0].content.blocks);
    expect(revisions2versions(revisions, canvas)[0]).toMatchObject({
      current: true,
      restoredFrom: { revisionId: "example-0" },
    });
  });
});
