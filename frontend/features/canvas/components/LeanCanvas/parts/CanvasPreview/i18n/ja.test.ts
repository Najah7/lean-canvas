import { describe, expect, it } from "vitest";
import { ja } from "./ja";

describe("progress message", () => {
  it("shows the remaining count, or completion at 0", () => {
    expect(ja.progress(1)).toBe("あと1つで、一枚が描きあがります");
    expect(ja.progress(0)).toBe("一枚、描きあがりました");
  });
});
