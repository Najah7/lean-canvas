import { describe, expect, it, vi } from "vitest";
import { emptyContent } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import type { Version } from "@/features/canvas/models/revision";
import { createHistoryStore, type HistoryOperations } from "./store";

const version: Version = {
  key: "a",
  revisionId: "a",
  at: "2026-12-29T23:07:00",
  content: emptyContent(),
  previous: null,
  current: false,
};

function setup({ agreed = true, failure = null as CanvasFailure | null, copies = true } = {}) {
  const operations = {
    revert: vi.fn(async () => failure),
    copy: copies ? vi.fn(async () => (failure ? { failure } : { id: "copied" })) : undefined,
  } satisfies HistoryOperations;
  const confirm = vi.fn(async () => agreed);
  const report = vi.fn();
  const navigate = vi.fn();
  const sut = createHistoryStore({ operations, confirm, report, navigate });
  return { sut, operations, confirm, report, navigate };
}

describe("revert", () => {
  it("selects the newest version and tells what was reverted to, until the next action", async () => {
    // Arrange
    const { sut } = setup();
    sut.select("a");

    // Act
    await sut.revert(version);
    const reverted = sut.getSnapshot();
    sut.setShowDiff(false);

    // Assert
    expect(reverted).toMatchObject({ selected: null, reverting: false, notice: { kind: "reverted", at: version.at } });
    expect(sut.getSnapshot().notice).toBeNull();
  });

  it("keeps the selection and tells that nothing changed when it fails", async () => {
    // Arrange
    const { sut, report } = setup({ failure: "requestFailed" });
    sut.select("a");

    // Act
    await sut.revert(version);

    // Assert
    expect(sut.getSnapshot()).toMatchObject({ selected: "a", reverting: false, notice: { kind: "failed" } });
    expect(report).not.toHaveBeenCalled();
  });

  it("asks and reverts once when pressed twice", async () => {
    // Arrange
    const { sut, confirm, operations } = setup();

    // Act
    await Promise.all([sut.revert(version), sut.revert(version)]);

    // Assert
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(operations.revert).toHaveBeenCalledTimes(1);
  });

  it("can be done again after it finished", async () => {
    // Arrange
    const { sut, operations } = setup();

    // Act
    await sut.revert(version);
    await sut.revert({ ...version, key: "b", revisionId: "b" });

    // Assert
    expect(operations.revert.mock.calls).toEqual([["a"], ["b"]]);
  });

  it("does nothing when the answer is no", async () => {
    // Arrange
    const { sut, operations } = setup({ agreed: false });

    // Act
    await sut.revert(version);

    // Assert
    expect(operations.revert).not.toHaveBeenCalled();
    expect(sut.getSnapshot()).toMatchObject({ reverting: false, notice: null });
  });
});

describe("copy", () => {
  it.each([
    { name: "moves to the copy", input: {}, output: { paths: [["/canvases/copied"]], messages: [] } },
    {
      name: "tells that it failed",
      input: { failure: "requestFailed" as const },
      output: { paths: [], messages: [["copyFailed"]] },
    },
    {
      name: "stores nothing for the example",
      input: { copies: false },
      output: { paths: [], messages: [["exampleCopy"]] },
    },
  ])("$name", async ({ input, output }) => {
    // Arrange
    const { sut, navigate, report } = setup(input);

    // Act
    await sut.copy(emptyContent());

    // Assert
    expect(navigate.mock.calls).toEqual(output.paths);
    expect(report.mock.calls).toEqual(output.messages);
  });
});
