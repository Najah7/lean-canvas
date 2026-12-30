import { afterEach, describe, expect, it } from "vitest";
import { answer, confirm, getSnapshot } from "./store";

const open = () => getSnapshot()!.id;

afterEach(() => {
  const current = getSnapshot();
  if (current) answer(current.id, false);
});

describe("confirm", () => {
  it.each([true, false])("resolves to the answer %s and closes", async (yes) => {
    const asked = confirm({ title: "a" });
    answer(open(), yes);
    await expect(asked).resolves.toBe(yes);
    expect(getSnapshot()).toBeNull();
  });

  it("shows only one question at a time", async () => {
    const first = confirm({ title: "first" });
    await expect(confirm({ title: "second" })).resolves.toBe(false);
    expect(getSnapshot()?.title).toBe("first");
    answer(open(), true);
    await expect(first).resolves.toBe(true);
  });

  it("is refused when withdrawn", async () => {
    const controller = new AbortController();
    const asked = confirm({ title: "a" }, { signal: controller.signal });
    controller.abort();
    await expect(asked).resolves.toBe(false);
    expect(getSnapshot()).toBeNull();
  });

  it("ignores a late answer to an earlier question", async () => {
    const first = confirm({ title: "first" });
    const earlier = open();
    answer(earlier, false);
    await first;
    void confirm({ title: "second" });
    answer(earlier, true);
    expect(getSnapshot()?.title).toBe("second");
  });
});
