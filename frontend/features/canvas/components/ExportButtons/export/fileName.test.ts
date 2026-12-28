import { describe, expect, it } from "vitest";
import { fileName } from "./fileName";

describe("fileName", () => {
  it.each([
    ["となりの工具箱", "となりの工具箱.png"],
    ["a/b: c?", "a_b_ c_.png"],
    [" spaced ", "spaced.png"],
  ])("names %j", (title, name) => {
    expect(fileName(title, "png")).toBe(name);
  });
});
