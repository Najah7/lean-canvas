import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvas, emptyContent, type CanvasPatch, type LeanCanvas } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { getSnapshot as getToasts } from "@/shared/notification/toast/store";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { readDraft } from "./draftStorage";
import type { CanvasSource } from "./source";
import {
  createCanvasStore,
  CREATE_DELAY_MS,
  SAVE_DELAY_MS,
  type CreateResult,
  type EditorOperations,
  type OpenResult,
  type ShareResult,
} from "./store";

const OPENED_BEFORE = "2026-01-01T00:00:00.000Z";
const saved = createCanvas({ ...emptyContent(), title: "保存済み" }, OPENED_BEFORE);

function setup(source: CanvasSource, stored: LeanCanvas | null = null) {
  const operations = {
    checkSignedIn: vi.fn(async (): Promise<CanvasFailure | null> => null),
    open: vi.fn(async (): Promise<OpenResult> => (stored ? { canvas: stored } : { failure: "missing" })),
    create: vi.fn(async (canvas: LeanCanvas): Promise<CreateResult> => {
      stored = { ...canvas, id: "issued" };
      return { canvas: stored };
    }),
    save: vi.fn(async (id: string, { blocks, ...changes }: CanvasPatch): Promise<CanvasFailure | null> => {
      if (stored) stored = { ...stored, ...changes, id, blocks: { ...stored.blocks, ...blocks } };
      return null;
    }),
    share: vi.fn(async (): Promise<ShareResult> => ({ shareToken: "token" })),
    unshare: vi.fn(async (): Promise<CanvasFailure | null> => null),
  } satisfies EditorOperations;
  const onCreate = vi.fn();
  const onUnauthorized = vi.fn();
  const store = createCanvasStore({ source, operations, onCreate, onUnauthorized });
  return { operations, onCreate, onUnauthorized, store };
}

const settle = () => vi.advanceTimersByTimeAsync(0);

function memoryStorage() {
  const items = new Map<string, string>();
  return {
    getItem: (key: string) => items.get(key) ?? null,
    setItem: (key: string, value: string) => void items.set(key, value),
    removeItem: (key: string) => void items.delete(key),
  };
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("sessionStorage", memoryStorage());
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe("a new canvas", () => {
  async function opened(source: CanvasSource = { kind: "blank" }) {
    const context = setup(source);
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    return { ...context, unsubscribe };
  }

  it("is not saved when nothing is written, even if the frame changes", async () => {
    const { store, operations, unsubscribe } = await opened();
    store.setFrame("gold");
    unsubscribe();
    await vi.runAllTimersAsync();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "idle", canvas: { frame: "gold" } });
    expect(operations.create).not.toHaveBeenCalled();
  });

  it("is created once, soon after the first text, and takes the issued id", async () => {
    const { store, operations, onCreate } = await opened();
    store.setTitle("a");
    await vi.advanceTimersByTimeAsync(CREATE_DELAY_MS);
    expect(onCreate).toHaveBeenCalledExactlyOnceWith("issued");
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "saved", canvas: { id: "issued" } });

    store.setTitle("ab");
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(operations.create).toHaveBeenCalledTimes(1);
    expect(operations.save.mock.lastCall?.slice(0, 2)).toEqual(["issued", { title: "ab" }]);
  });

  it("is not created twice when saved again during the creation", async () => {
    const { store, operations } = await opened();
    let finish: () => void = () => {};
    operations.create.mockImplementationOnce(
      (canvas) => new Promise((resolve) => (finish = () => resolve({ canvas: { ...canvas, id: "issued" } }))),
    );
    store.setTitle("a");
    void store.save();
    store.setTitle("ab");
    void store.save();
    finish();
    await settle();
    expect(operations.create).toHaveBeenCalledTimes(1);
    expect(operations.save.mock.lastCall?.slice(0, 2)).toEqual(["issued", { title: "ab" }]);
  });

  it("does not move the address after leaving", async () => {
    const { store, operations, onCreate, unsubscribe } = await opened();
    store.setTitle("a");
    unsubscribe();
    await settle();
    expect(operations.create).toHaveBeenCalledTimes(1);
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("starts from a template, saved on the first edit", async () => {
    const { store, operations } = await opened({ kind: "template", id: "shop" });
    expect(store.getSnapshot().canvas?.frame).toBe("gold");
    await vi.runAllTimersAsync();
    expect(operations.create).not.toHaveBeenCalled();
    store.setFrame("oak");
    await vi.runAllTimersAsync();
    expect(operations.create).toHaveBeenCalledTimes(1);
  });

  it("is missing for an unknown template", async () => {
    const { store } = await opened({ kind: "template", id: "unknown" });
    expect(store.getSnapshot().status).toBe("missing");
  });
});

describe("a saved canvas", () => {
  const source: CanvasSource = { kind: "saved", id: saved.id };

  async function opened() {
    const context = setup(source, saved);
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    return { ...context, unsubscribe };
  }

  it("is opened without being saved", async () => {
    const { store, operations, unsubscribe } = await opened();
    unsubscribe();
    await vi.runAllTimersAsync();
    expect(operations.open).toHaveBeenCalledTimes(1);
    expect(operations.save).not.toHaveBeenCalled();
    expect(store.getSnapshot().saveStatus).toBe("saved");
  });

  it("is missing when it does not exist", async () => {
    const { store } = setup(source);
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().status).toBe("missing");
  });

  it("asks to sign in when opening is refused", async () => {
    const { store, operations, onUnauthorized } = setup(source, saved);
    operations.open.mockResolvedValueOnce({ failure: "unauthorized" });
    store.subscribe(() => {});
    await settle();
    expect(onUnauthorized).toHaveBeenCalledTimes(1);
  });

  it("changes one block and keeps the others", async () => {
    const { store, unsubscribe } = await opened();
    store.setBlock("problem", "p");
    store.setBlock("earlyAdopters", "e");
    expect(store.getSnapshot().canvas?.blocks).toMatchObject({ problem: "p", earlyAdopters: "e", solution: "" });
    unsubscribe();
  });

  it("ignores changes until it is loaded", () => {
    const { store, operations } = setup(source, saved);
    store.setTitle("a");
    vi.runAllTimers();
    expect(operations.save).not.toHaveBeenCalled();
  });

  it("saves once, after input stops for a while", async () => {
    const { store, operations } = await opened();
    store.setTitle("a");
    vi.advanceTimersByTime(SAVE_DELAY_MS - 1);
    store.setTitle("ab");
    vi.advanceTimersByTime(SAVE_DELAY_MS - 1);
    expect(operations.save).not.toHaveBeenCalled();
    expect(store.getSnapshot().saveStatus).toBe("unsaved");
    await vi.advanceTimersByTimeAsync(1);
    expect(operations.save).toHaveBeenCalledTimes(1);
    expect(store.getSnapshot().saveStatus).toBe("saved");
  });

  it("saves at once on request, and only when something changed", async () => {
    const { store, operations } = await opened();
    await store.save();
    expect(operations.save).not.toHaveBeenCalled();
    store.setTitle("a");
    await store.save();
    await vi.runAllTimersAsync();
    expect(operations.save).toHaveBeenCalledTimes(1);
  });

  it("saves pending changes on leave", async () => {
    const { store, operations, unsubscribe } = await opened();
    store.setTitle("a");
    unsubscribe();
    expect(operations.save).toHaveBeenCalledExactlyOnceWith(saved.id, { title: "a" }, { leaving: true });
  });

  it("shows changes made elsewhere when it is shown again", async () => {
    const { store, operations, unsubscribe } = await opened();
    unsubscribe();
    await operations.save(saved.id, { title: "別名" });
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot().canvas?.title).toBe("別名");
  });

  it("keeps input that could not be saved", async () => {
    const { store, operations, unsubscribe } = await opened();
    operations.save.mockResolvedValue("requestFailed");
    store.setTitle("未保存");
    unsubscribe();
    await settle();
    expect(getToasts()).toMatchObject([{ kind: "error" }]);
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "unsaved", canvas: { title: "未保存" } });
  });
});

describe("what a save sends", () => {
  async function opened() {
    const context = setup({ kind: "saved", id: saved.id }, saved);
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    return { ...context, unsubscribe };
  }
  const sent = (context: Awaited<ReturnType<typeof opened>>) => context.operations.save.mock.lastCall?.[1];

  it("is only what changed since the last save", async () => {
    const context = await opened();
    context.store.setBlock("problem", "p");
    context.store.setBlock("solution", "s");
    await context.store.save();
    expect(sent(context)).toEqual({ blocks: { problem: "p", solution: "s" } });

    context.store.setFrame("gold");
    await context.store.save();
    expect(sent(context)).toEqual({ frame: "gold" });
    context.unsubscribe();
  });

  it("includes what an earlier save failed to send", async () => {
    const context = await opened();
    context.operations.save.mockResolvedValueOnce("requestFailed");
    context.store.setTitle("a");
    await context.store.save();
    context.store.setBlock("problem", "p");
    await context.store.save();
    expect(sent(context)).toEqual({ title: "a", blocks: { problem: "p" } });
    context.unsubscribe();
  });

  it("includes a value taken back while it was being sent", async () => {
    const context = await opened();
    let finish: (failure: null) => void = () => {};
    context.operations.save.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    context.store.setTitle("ab");
    const first = context.store.save();
    context.store.setTitle(saved.title);
    finish(null);
    await first;
    await context.store.save();
    expect(sent(context)).toEqual({ title: saved.title });
    context.unsubscribe();
  });
});

describe("closing the tab", () => {
  async function opened() {
    const page = new EventTarget();
    vi.stubGlobal("window", page);
    const context = setup({ kind: "saved", id: saved.id }, saved);
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    const warns = () => {
      const event = new Event("beforeunload", { cancelable: true });
      page.dispatchEvent(event);
      return event.defaultPrevented;
    };
    return { ...context, unsubscribe, warns };
  }

  it("warns only while input is unsaved", async () => {
    const { store, warns } = await opened();
    expect(warns()).toBe(false);
    store.setTitle("a");
    expect(warns()).toBe(true);
    await store.save();
    expect(warns()).toBe(false);
  });

  it("still warns after leaving the page when the save failed", async () => {
    const { store, operations, unsubscribe, warns } = await opened();
    operations.save.mockResolvedValue("requestFailed");
    store.setTitle("a");
    unsubscribe();
    await settle();
    expect(warns()).toBe(true);
  });
});

describe("sharing", () => {
  async function opened(source: CanvasSource, stored: LeanCanvas | null = null) {
    const context = setup(source, stored);
    context.store.subscribe(() => {});
    await settle();
    return context;
  }

  it("saves what is on screen before issuing the link", async () => {
    const { store, operations } = await opened({ kind: "blank" });
    store.setTitle("a");
    await store.share();
    expect(operations.create).toHaveBeenCalledTimes(1);
    expect(operations.share).toHaveBeenCalledExactlyOnceWith("issued");
    expect(store.getSnapshot().canvas?.shareToken).toBe("token");
  });

  it("does not share a canvas with nothing written", async () => {
    const { store, operations } = await opened({ kind: "blank" });
    await store.share();
    expect(operations.share).not.toHaveBeenCalled();
    expect(getToasts().at(-1)?.message).toBe("何か書くと共有できます");
  });

  it("drops the token when sharing is stopped", async () => {
    const { store, operations } = await opened({ kind: "saved", id: "issued" }, { ...saved, id: "issued", shareToken: "token" });
    await store.unshare();
    expect(operations.unshare).toHaveBeenCalledExactlyOnceWith("issued");
    expect(store.getSnapshot().canvas?.shareToken).toBeUndefined();
  });
});

describe("saving by key", () => {
  async function opened() {
    const page = new EventTarget();
    vi.stubGlobal("window", page);
    const context = setup({ kind: "saved", id: saved.id }, saved);
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    const press = (key: string, metaKey: boolean) => {
      const event = Object.assign(new Event("keydown", { cancelable: true }), { key, metaKey, ctrlKey: false });
      page.dispatchEvent(event);
      return event.defaultPrevented;
    };
    return { ...context, unsubscribe, press };
  }

  it("saves at once instead of the browser saving the page", async () => {
    const { store, operations, press } = await opened();
    store.setTitle("a");
    expect(press("s", true)).toBe(true);
    await settle();
    expect(operations.save).toHaveBeenCalledTimes(1);
  });

  it("leaves other keys alone", async () => {
    const { press } = await opened();
    expect(press("s", false)).toBe(false);
  });

  it("stops listening once the page is left", async () => {
    const { unsubscribe, press } = await opened();
    unsubscribe();
    expect(press("s", true)).toBe(false);
  });
});

describe("writing without an account", () => {
  async function guest(source: CanvasSource = { kind: "blank" }) {
    const context = setup(source);
    context.operations.checkSignedIn.mockResolvedValue("unauthorized");
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    return { ...context, unsubscribe };
  }

  it("stays on the editor and does not try to store", async () => {
    const { store, operations, onUnauthorized } = await guest();
    store.setTitle("a");
    await vi.advanceTimersByTimeAsync(SAVE_DELAY_MS);
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(operations.create).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "unsaved" });
    expect(store.getSnapshot().signInNeeded).toBeFalsy();
  });

  it("asks to sign in on save and on share", async () => {
    const { store, operations } = await guest();
    store.setTitle("a");
    await store.save();
    expect(store.getSnapshot().signInNeeded).toBe(true);
    store.dismissSignIn();
    await store.share();
    expect(store.getSnapshot().signInNeeded).toBe(true);
    expect(operations.share).not.toHaveBeenCalled();
  });

  it("stores the input once signed in, even in a new editor", async () => {
    const before = await guest();
    before.store.setTitle("kept");
    before.store.prepareSignIn();
    before.unsubscribe();
    expect(takeReturnPath()).toBe("/canvases/new");

    const { store, operations, onCreate } = setup({ kind: "blank" });
    store.subscribe(() => {});
    await settle();
    expect(operations.create.mock.lastCall?.[0]).toMatchObject({ title: "kept" });
    expect(onCreate).toHaveBeenCalledExactlyOnceWith("issued");
    expect(readDraft({ kind: "blank" })).toBeUndefined();
  });

  it("stores the input when the same editor is shown again", async () => {
    const { store, operations, unsubscribe } = await guest();
    store.setTitle("kept");
    unsubscribe();
    operations.checkSignedIn.mockResolvedValue(null);
    store.subscribe(() => {});
    await settle();
    expect(operations.create).toHaveBeenCalledTimes(1);
  });

  it("does not put a draft into another template", async () => {
    const { store } = await guest();
    store.setTitle("kept");
    expect(readDraft({ kind: "template", id: "cafe" })).toBeUndefined();
  });
});
