import { describe, expect, it } from "vitest";
import { url2source } from "./source";

describe("url2source", () => {
  it.each([
    ["/canvases/new", "", { kind: "blank" }],
    ["/canvases/new", "template=cafe", { kind: "template", id: "cafe" }],
    ["/canvases/01ARZ3NDEKTSV4RRFFQ69G5FAV", "", { kind: "saved", id: "01ARZ3NDEKTSV4RRFFQ69G5FAV" }],
    ["/canvases", "", { kind: "blank" }],
  ])("reads %s?%s", (pathname, query, source) => {
    expect(url2source(pathname, new URLSearchParams(query))).toEqual(source);
  });
});
