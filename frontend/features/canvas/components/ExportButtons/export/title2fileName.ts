// Path separators and the characters Windows rejects.
const FORBIDDEN = /[\\/:*?"<>|\u0000-\u001f]/g;

export function title2fileName(title: string, extension: "png" | "pdf"): string {
  return `${title.replace(FORBIDDEN, "_").trim()}.${extension}`;
}
