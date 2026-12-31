import { describe, expect, it } from "vitest";
import { loginSchema, signupSchema } from "./credentials";

const signup = { displayName: "a", email: "name@example.com", password: "12345678" };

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
  it("accepts valid values and trims the display name", () => {
    expect(signupSchema.parse({ ...signup, displayName: " a " })).toEqual(signup);
  });

  it.each(["", "   ", "\u3000"])("rejects a blank display name: %j", (displayName) => {
    expect(invalidFields(signupSchema.safeParse({ ...signup, displayName }))).toEqual(["displayName"]);
  });

  it("limits the lengths of the display name and the email address", () => {
    expect(invalidFields(signupSchema.safeParse({ ...signup, displayName: "😀".repeat(50) }))).toEqual([]);
    expect(invalidFields(signupSchema.safeParse({ ...signup, displayName: "a".repeat(51) }))).toEqual(["displayName"]);
    const email = `${"a".repeat(243)}@example.com`;
    expect(invalidFields(signupSchema.safeParse({ ...signup, email }))).toEqual(["email"]);
  });

  it("requires at least 8 characters in the password", () => {
    expect(invalidFields(signupSchema.safeParse({ ...signup, password: "1234567" }))).toEqual(["password"]);
    expect(invalidFields(signupSchema.safeParse({ ...signup, password: "12345678" }))).toEqual([]);
  });
});
