import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { createIdTokenCache } from "./idTokenCache";

const MINUTE_MS = 60 * 1000;

beforeEach(() => vi.useFakeTimers());
afterEach(() => vi.useRealTimers());

function createSut() {
  let issued = 0;
  return createIdTokenCache(async () => {
    issued += 1;
    const payload = { exp: (Date.now() + 60 * MINUTE_MS) / 1000, issued };
    return `header.${Buffer.from(JSON.stringify(payload)).toString("base64url")}.signature`;
  });
}

it("reuses the token until shortly before it expires", async () => {
  const sut = createSut();
  const first = await sut();
  vi.advanceTimersByTime(54 * MINUTE_MS);
  expect(await sut()).toBe(first);
  vi.advanceTimersByTime(MINUTE_MS);
  expect(await sut()).not.toBe(first);
});

it("fetches again after a failure", async () => {
  let fails = true;
  const token = await createSut()();
  const sut = createIdTokenCache(async () => {
    if (fails) throw new Error("unavailable");
    return token;
  });
  await expect(sut()).rejects.toThrow("unavailable");
  fails = false;
  await expect(sut()).resolves.toBe(token);
});
