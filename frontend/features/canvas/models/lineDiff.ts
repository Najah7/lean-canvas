export type DiffLine = { kind: "same" | "added" | "removed"; text: string };

/** Line endings and blank lines at the end are not taken as changes. */
export function text2lines(text: string): string[] {
  const trimmed = text.replace(/\r\n?/g, "\n").trimEnd();
  return trimmed === "" ? [] : trimmed.split("\n");
}

/** Keeps the longest common subsequence of lines, so that moved and repeated lines are told apart. */
export function compareLines(before: string, after: string): DiffLine[] {
  const from = text2lines(before);
  const to = text2lines(after);
  const common = Array.from({ length: from.length + 1 }, () => new Array<number>(to.length + 1).fill(0));
  for (let i = from.length - 1; i >= 0; i--) {
    for (let j = to.length - 1; j >= 0; j--) {
      common[i][j] = from[i] === to[j] ? common[i + 1][j + 1] + 1 : Math.max(common[i + 1][j], common[i][j + 1]);
    }
  }

  const lines: DiffLine[] = [];
  let i = 0;
  let j = 0;
  while (i < from.length || j < to.length) {
    if (i < from.length && j < to.length && from[i] === to[j]) {
      lines.push({ kind: "same", text: to[j] });
      i++;
      j++;
    } else if (i < from.length && (j === to.length || common[i + 1][j] >= common[i][j + 1])) {
      // Removals come first, so that a rewritten line reads as the old one and then the new one.
      lines.push({ kind: "removed", text: from[i++] });
    } else {
      lines.push({ kind: "added", text: to[j++] });
    }
  }
  return lines;
}
