import { describe, expect, it } from "vitest";
import { hash2token } from "./signupToken";

describe("hash2token", () => {
  it("reads the token from the fragment", () => {
    expect(hash2token("#token=a-b_c")).toBe("a-b_c");
  });

  it.each(["", "#", "#token=", "#other=a"])("finds no token in %j", (hash) => {
    expect(hash2token(hash)).toBeNull();
  });
});
