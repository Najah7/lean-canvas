import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { getExpiring, removeExpiring, setExpiring } from "./expiringStorage";
import { memoryStorage } from "./memoryStorage";

const DAY_MS = 24 * 60 * 60 * 1000;

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("localStorage", memoryStorage());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("expiringStorage", () => {
  it("returns what was set until a day has passed", () => {
    setExpiring("key", { a: 1 });
    vi.advanceTimersByTime(DAY_MS - 1);
    expect(getExpiring("key")).toEqual({ a: 1 });
  });

  it("forgets and removes what is a day old", () => {
    setExpiring("key", "a");
    vi.advanceTimersByTime(DAY_MS);
    expect(getExpiring("key")).toBeNull();
    expect(localStorage.getItem("key")).toBeNull();
  });

  it("returns nothing for what was never set or was removed", () => {
    expect(getExpiring("key")).toBeNull();
    setExpiring("key", "a");
    removeExpiring("key");
    expect(getExpiring("key")).toBeNull();
  });
});
