import { describe, expect, it } from "vitest";
import { parseSource } from "./source";

describe("parseSource", () => {
  it.each([
    ["/canvases/new", "", { kind: "blank" }],
    ["/canvases/new", "template=cafe", { kind: "template", id: "cafe" }],
    ["/canvases/01ARZ3NDEKTSV4RRFFQ69G5FAV", "", { kind: "saved", id: "01ARZ3NDEKTSV4RRFFQ69G5FAV" }],
    ["/canvases", "", { kind: "blank" }],
  ])("reads %s?%s", (pathname, query, source) => {
    expect(parseSource(pathname, new URLSearchParams(query))).toEqual(source);
  });
});
