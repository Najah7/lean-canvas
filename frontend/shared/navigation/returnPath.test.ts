import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { memoryStorage } from "@/shared/storage/memoryStorage";
import { setReturnPath, takeReturnPath } from "./returnPath";

beforeEach(() => {
  vi.stubGlobal("localStorage", memoryStorage());
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("returnPath", () => {
  it("is taken only once", () => {
    setReturnPath("/canvases/new");
    expect(takeReturnPath()).toBe("/canvases/new");
    expect(takeReturnPath()).toBeNull();
  });
});
