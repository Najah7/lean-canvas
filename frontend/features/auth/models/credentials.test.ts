import { describe, expect, it } from "vitest";
import { completeSignupSchema, loginSchema, signupSchema } from "./credentials";

const account = { displayName: "a", password: "12345678" };

const invalidFields = (result: { error?: { issues: { path: PropertyKey[] }[] } }) =>
  result.error?.issues.map((issue) => issue.path[0]) ?? [];

describe("loginSchema", () => {
  it("accepts an email address and any non-empty password", () => {
    expect(invalidFields(loginSchema.safeParse({ email: "name@example.com", password: "a" }))).toEqual([]);
  });

  it("reports every empty field", () => {
    expect(invalidFields(loginSchema.safeParse({ email: "", password: "" }))).toEqual(["email", "password"]);
  });

  it.each(["name", "name@", "@example.com", "name@example", "na me@example.com", "a@b@example.com"])(
    "rejects a malformed email address: %s",
    (email) => {
      expect(invalidFields(loginSchema.safeParse({ email, password: "a" }))).toEqual(["email"]);
    },
  );
});

describe("signupSchema", () => {
  it("limits the length of the email address", () => {
    expect(invalidFields(signupSchema.safeParse({ email: "name@example.com" }))).toEqual([]);
    const email = `${"a".repeat(243)}@example.com`;
    expect(invalidFields(signupSchema.safeParse({ email }))).toEqual(["email"]);
  });
});

describe("completeSignupSchema", () => {
  it("accepts valid values and trims the display name", () => {
    expect(completeSignupSchema.parse({ ...account, displayName: " a " })).toEqual(account);
  });

  it.each(["", "   ", "\u3000"])("rejects a blank display name: %j", (displayName) => {
    expect(invalidFields(completeSignupSchema.safeParse({ ...account, displayName }))).toEqual(["displayName"]);
  });

  it("limits the length of the display name", () => {
    expect(invalidFields(completeSignupSchema.safeParse({ ...account, displayName: "😀".repeat(50) }))).toEqual([]);
    expect(invalidFields(completeSignupSchema.safeParse({ ...account, displayName: "a".repeat(51) }))).toEqual([
      "displayName",
    ]);
  });

  it("requires at least 8 characters in the password", () => {
    expect(invalidFields(completeSignupSchema.safeParse({ ...account, password: "1234567" }))).toEqual(["password"]);
    expect(invalidFields(completeSignupSchema.safeParse({ ...account, password: "12345678" }))).toEqual([]);
  });
});
