export type CanvasSource = { kind: "blank" } | { kind: "saved"; id: string } | { kind: "template"; id: string };

export function parseSource(params: Pick<URLSearchParams, "get">): CanvasSource {
  const id = params.get("id");
  if (id !== null) return { kind: "saved", id };
  const template = params.get("template");
  if (template !== null) return { kind: "template", id: template };
  return { kind: "blank" };
}

export function isSameSource(a: CanvasSource, b: CanvasSource): boolean {
  if (a.kind === "blank" || b.kind === "blank") return a.kind === b.kind;
  return a.kind === b.kind && a.id === b.id;
}
