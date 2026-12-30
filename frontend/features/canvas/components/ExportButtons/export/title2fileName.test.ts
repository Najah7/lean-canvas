import { describe, expect, it } from "vitest";
import { title2fileName } from "./title2fileName";

describe("title2fileName", () => {
  it.each([
    ["となりの工具箱", "となりの工具箱.png"],
    ["a/b: c?", "a_b_ c_.png"],
    [" spaced ", "spaced.png"],
  ])("names %j", (title, name) => {
    expect(title2fileName(title, "png")).toBe(name);
  });
});
