import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { emptyContent } from "@/features/canvas/models/canvas";
import { memoryStorage } from "@/shared/storage/memoryStorage";
import { readDraft, removeDraft, writeDraft } from "./draftStorage";
import type { CanvasSource } from "./source";

const blank: CanvasSource = { kind: "blank" };
const template: CanvasSource = { kind: "template", id: "cafe" };
const draft = { source: blank, content: emptyContent(), saveAfterSignIn: true };

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("draftStorage", () => {
  it("reads the draft of the same source only", () => {
    expect(writeDraft(draft)).toBe(true);
    expect(readDraft(blank)).toEqual(draft);
    expect(readDraft(template)).toBeUndefined();
  });

  it("removes the draft of the same source only", () => {
    writeDraft(draft);
    removeDraft(template);
    expect(readDraft(blank)).toEqual(draft);
    removeDraft(blank);
    expect(readDraft(blank)).toBeUndefined();
  });

  it("tells that nothing was kept without storage", () => {
    vi.stubGlobal("localStorage", undefined);
    expect(writeDraft(draft)).toBe(false);
    expect(readDraft(blank)).toBeUndefined();
  });
});
