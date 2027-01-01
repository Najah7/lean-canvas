import { describe, expect, it } from "vitest";
import { lacksKind, url2source } from "./source";

describe("url2source", () => {
  it.each([
    ["/canvases/new", "", { kind: "blank" }],
    ["/canvases/new", "kind=business", { kind: "blank", canvasKind: "business" }],
    ["/canvases/new", "kind=other", { kind: "blank" }],
    ["/canvases/new", "template=cafe", { kind: "template", id: "cafe" }],
    ["/canvases/01ARZ3NDEKTSV4RRFFQ69G5FAV", "", { kind: "saved", id: "01ARZ3NDEKTSV4RRFFQ69G5FAV" }],
    ["/canvases", "", { kind: "blank" }],
  ])("reads %s?%s", (pathname, query, source) => {
    expect(url2source(pathname, new URLSearchParams(query))).toEqual(source);
  });
});

describe("lacksKind", () => {
  it.each([
    ["/canvases/new", "", true],
    ["/canvases/new", "kind=other", true],
    ["/canvases/new", "kind=lean", false],
    ["/canvases/new", "kind=business", false],
    ["/canvases/new", "template=cafe", false],
    ["/canvases/01ARZ3NDEKTSV4RRFFQ69G5FAV", "", false],
  ])("judges %s?%s as %s", (pathname, query, lacking) => {
    expect(lacksKind(pathname, new URLSearchParams(query))).toBe(lacking);
  });
});
