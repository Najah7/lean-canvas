import { describe, expect, it } from "vitest";
import { canvas } from "./canvas";

describe("canvas", () => {
  it("counts the blocks left to fill", () => {
    expect(canvas.preview.progress(1)).toBe("あと1つで、一枚が描きあがります");
    expect(canvas.preview.progress(0)).toBe("一枚、描きあがりました");
  });

  it("dates the draft", () => {
    expect(canvas.caption.draftDate(new Date(2026, 0, 5, 12).toISOString())).toBe("2026年1月5日の下描き");
    expect(canvas.caption.draftDate("")).toBe("");
  });
});
