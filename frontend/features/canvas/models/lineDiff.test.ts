import { describe, expect, it } from "vitest";
import { compareLines } from "./lineDiff";

const mark = { same: " ", added: "+", removed: "-" } as const;

describe("compareLines", () => {
  it.each([
    { name: "added", input: ["a", "a\nb"], output: [" a", "+b"] },
    { name: "removed where it was", input: ["a\nb\nc", "a\nc"], output: [" a", "-b", " c"] },
    { name: "rewritten", input: ["a\nb\nc", "a\nB\nc"], output: [" a", "-b", "+B", " c"] },
    { name: "swapped", input: ["a\nb", "b\na"], output: ["-a", " b", "+a"] },
    { name: "same line repeated once more", input: ["a\nb", "a\nb\na"], output: [" a", " b", "+a"] },
    { name: "one of two same lines removed", input: ["a\na", "a"], output: [" a", "-a"] },
    { name: "from empty", input: ["", "a"], output: ["+a"] },
    { name: "to empty", input: ["a", ""], output: ["-a"] },
    { name: "both empty", input: ["", ""], output: [] },
    { name: "line endings and trailing blank lines", input: ["a\r\nb\n\n", "a\nb"], output: [" a", " b"] },
  ])("$name", ({ input: [before, after], output }) => {
    // Act
    const lines = compareLines(before, after);

    // Assert
    expect(lines.map(({ kind, text }) => `${mark[kind]}${text}`)).toEqual(output);
  });
});
