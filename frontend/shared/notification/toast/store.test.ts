import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { dismiss, getSnapshot, toast, TOAST_MS } from "./store";

beforeEach(() => vi.useFakeTimers());
afterEach(() => {
  getSnapshot().forEach(({ id }) => dismiss(id));
  vi.useRealTimers();
});

describe("toast", () => {
  it("disappears after a while", () => {
    toast.error("失敗");
    expect(getSnapshot()).toMatchObject([{ kind: "error", message: "失敗" }]);
    vi.advanceTimersByTime(TOAST_MS.error);
    expect(getSnapshot()).toEqual([]);
  });

  it("extends a duplicate instead of adding another", () => {
    toast.error("失敗");
    vi.advanceTimersByTime(TOAST_MS.error - 1);
    toast.error("失敗");
    vi.advanceTimersByTime(TOAST_MS.error - 1);
    expect(getSnapshot()).toHaveLength(1);
  });
});
