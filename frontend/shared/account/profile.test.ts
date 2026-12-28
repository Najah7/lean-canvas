import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { clearDisplayName, loadDisplayName, PROFILE_KEY, saveDisplayName } from "./profile";

let items: Map<string, string>;

beforeEach(() => {
  items = new Map();
  vi.stubGlobal("window", {
    localStorage: {
      getItem: (key: string) => items.get(key) ?? null,
      setItem: (key: string, value: string) => void items.set(key, value),
      removeItem: (key: string) => void items.delete(key),
    },
  });
});
afterEach(() => vi.unstubAllGlobals());

describe("profile", () => {
  it("keeps the display name until it is cleared", async () => {
    await saveDisplayName("見本");
    expect(await loadDisplayName()).toBe("見本");
    await clearDisplayName();
    expect(await loadDisplayName()).toBe("");
  });

  it.each(["{oops", "null", "[]", '{"displayName":1}'])("treats broken data as not set: %s", async (raw) => {
    items.set(PROFILE_KEY, raw);
    expect(await loadDisplayName()).toBe("");
  });
});
