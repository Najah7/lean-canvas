import type { CanvasContent } from "@/features/canvas/models/canvas";
import { text2lines } from "@/features/canvas/models/lineDiff";
import { BLOCKS } from "@/shared/data/blocks";
import type { BlockKey } from "@/shared/models/block";

export type Revision = {
  id: string;
  canvasId: string;
  createdAt: string;
  restoredFrom?: { revisionId: string; createdAt: string };
  content: CanvasContent;
};

export type CurrentCanvas = CanvasContent & { id: string; updatedAt: string };

/** What the history lists: every revision, and the canvas itself when no revision holds it. */
export type Version = {
  key: string;
  /** Null for content that is not stored as a revision. */
  revisionId: string | null;
  at: string;
  restoredFrom?: Revision["restoredFrom"];
  content: CanvasContent;
  /** Null for the oldest version. */
  previous: CanvasContent | null;
  current: boolean;
};

const sameText = (a: string, b: string) => text2lines(a).join("\n") === text2lines(b).join("\n");

function holds(content: CanvasContent, canvas: CanvasContent) {
  return (
    content.title === canvas.title &&
    content.frame === canvas.frame &&
    Object.entries(canvas.blocks).every(([key, text]) =>
      sameText(content.blocks[key as keyof CanvasContent["blocks"]], text),
    )
  );
}

function revisions2unlinkedVersions(
  revisions: readonly Revision[],
  canvas: CurrentCanvas,
): Omit<Version, "previous">[] {
  const unlinked = revisions.map(({ id, createdAt, restoredFrom, content }, index) => ({
    key: id,
    revisionId: id,
    at: createdAt,
    restoredFrom,
    content,
    current: index === 0 && holds(content, canvas),
  }));
  if (unlinked[0]?.current) return unlinked;

  const { title, kind, frame, blocks, updatedAt } = canvas;
  const unstored = {
    key: "current",
    revisionId: null,
    at: updatedAt,
    content: { title, kind, frame, blocks },
    current: true,
  };
  return [unstored, ...unlinked];
}

/** Takes the revisions newest first, and lists them in that order. */
export function revisions2versions(revisions: readonly Revision[], canvas: CurrentCanvas): Version[] {
  return revisions2unlinkedVersions(revisions, canvas).map((version, index, unlinked) => ({
    ...version,
    previous: unlinked[index + 1]?.content ?? null,
  }));
}

export type VersionChanges = {
  /** In the order of their numbers. A sub field counts as its block. */
  blocks: BlockKey[];
  title: boolean;
  frame: boolean;
};

/** Without a previous version, everything written counts as added. */
export function changesBetween(previous: CanvasContent | null, next: CanvasContent): VersionChanges {
  const changed = (key: keyof CanvasContent["blocks"]) => !sameText(previous?.blocks[key] ?? "", next.blocks[key]);
  return {
    blocks: BLOCKS[next.kind]
      .filter(({ key, sub }) => changed(key) || (sub !== undefined && changed(sub.key)))
      .map(({ key }) => key),
    title: previous !== null && previous.title !== next.title,
    frame: previous !== null && previous.frame !== next.frame,
  };
}
