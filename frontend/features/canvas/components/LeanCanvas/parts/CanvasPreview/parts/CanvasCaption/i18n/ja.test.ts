import { describe, expect, it } from "vitest";
import { ja } from "./ja";

describe("draft date", () => {
  it("formats in the device's local date", () => {
    expect(ja.draftDate(new Date(2026, 0, 5, 12).toISOString())).toBe("2026年1月5日の下描き");
  });

  it("is empty for an unparsable date", () => {
    expect(ja.draftDate("")).toBe("");
  });
});
