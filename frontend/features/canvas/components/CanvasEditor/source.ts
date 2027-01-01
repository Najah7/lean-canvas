// A blank lean canvas has no canvasKind, as the drafts stored before the kinds have none.
export type CanvasSource =
  { kind: "blank"; canvasKind?: "business" } | { kind: "saved"; id: string } | { kind: "template"; id: string };

const SAVED_PATH = /^\/canvases\/([^/]+)$/;
// Shaped like the path of a saved canvas, but it starts a new one.
const NEW_PATH = "/canvases/new";

/** Whether a new canvas was asked for without saying what to start from, as by a link typed or kept by hand. */
export function lacksKind(pathname: string, params: Pick<URLSearchParams, "get">): boolean {
  const kind = params.get("kind");
  return pathname === NEW_PATH && params.get("template") === null && kind !== "lean" && kind !== "business";
}

export function url2source(pathname: string, params: Pick<URLSearchParams, "get">): CanvasSource {
  const id = pathname === NEW_PATH ? undefined : SAVED_PATH.exec(pathname)?.[1];
  if (id !== undefined) return { kind: "saved", id: decodeURIComponent(id) };
  const template = params.get("template");
  if (template !== null) return { kind: "template", id: template };
  return params.get("kind") === "business" ? { kind: "blank", canvasKind: "business" } : { kind: "blank" };
}

export function isSameSource(a: CanvasSource, b: CanvasSource): boolean {
  if (a.kind === "blank" || b.kind === "blank")
    return a.kind === "blank" && b.kind === "blank" && a.canvasKind === b.canvasKind;
  return a.kind === b.kind && a.id === b.id;
}
