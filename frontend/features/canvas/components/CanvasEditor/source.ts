export type CanvasSource = { kind: "blank" } | { kind: "saved"; id: string } | { kind: "template"; id: string };

const SAVED_PATH = /^\/canvases\/([^/]+)$/;
// Shaped like the path of a saved canvas, but it starts a new one.
const NEW_PATH = "/canvases/new";

export function parseSource(pathname: string, params: Pick<URLSearchParams, "get">): CanvasSource {
  const id = pathname === NEW_PATH ? undefined : SAVED_PATH.exec(pathname)?.[1];
  if (id !== undefined) return { kind: "saved", id: decodeURIComponent(id) };
  const template = params.get("template");
  if (template !== null) return { kind: "template", id: template };
  return { kind: "blank" };
}

export function isSameSource(a: CanvasSource, b: CanvasSource): boolean {
  if (a.kind === "blank" || b.kind === "blank") return a.kind === b.kind;
  return a.kind === b.kind && a.id === b.id;
}
