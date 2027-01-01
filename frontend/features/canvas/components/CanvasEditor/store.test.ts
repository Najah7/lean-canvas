import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createCanvas, emptyContent, type CanvasPatch, type LeanCanvas } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { answer, getSnapshot as getConfirmation } from "@/shared/confirm/store";
import { getSnapshot as getToasts } from "@/shared/notification/toast/store";
import { takeReturnPath } from "@/shared/navigation/returnPath";
import { memoryStorage } from "@/shared/storage/memoryStorage";
import { readDraft } from "./draftStorage";
import type { CanvasSource } from "./source";
import {
  createCanvasStore,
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
  const navigate = vi.fn();
  const confirm = vi.fn<(options: unknown, extra: { signal: AbortSignal }) => Promise<boolean>>(async () => false);
  const store = createCanvasStore({ source, operations, onCreate, onUnauthorized, confirm, navigate });
  return { operations, onCreate, onUnauthorized, confirm, navigate, store };
}

const settle = () => vi.advanceTimersByTimeAsync(0);

beforeEach(() => {
  vi.useFakeTimers();
  vi.stubGlobal("localStorage", memoryStorage());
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

  it("is created only on request, and takes the issued id", async () => {
    const { store, operations, onCreate } = await opened();
    store.setTitle("a");
    await vi.runAllTimersAsync();
    expect(operations.create).not.toHaveBeenCalled();
    expect(store.getSnapshot().saveStatus).toBe("unsaved");

    await store.save();
    expect(onCreate).toHaveBeenCalledExactlyOnceWith("issued");
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "saved", canvas: { id: "issued" } });
  });

  it("is not sent while a field is too long, and says which one", async () => {
    const { store, operations } = await opened();
    store.setBlock("problem", "a".repeat(501));

    await store.save();

    expect(operations.create).not.toHaveBeenCalled();
    expect(store.getSnapshot().saveStatus).toBe("unsaved");
    expect(getToasts()).toContainEqual(expect.objectContaining({ message: expect.stringContaining("課題") }));
    // The toasts are shared by every test, so this one is left to expire.
    await vi.runAllTimersAsync();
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
    expect(operations.save.mock.lastCall).toEqual(["issued", { title: "ab" }]);
  });

  it("does not move the address after leaving", async () => {
    const { store, onCreate, unsubscribe } = await opened();
    store.setTitle("a");
    const saving = store.save();
    unsubscribe();
    await saving;
    expect(onCreate).not.toHaveBeenCalled();
  });

  it("starts from a template, unsaved only once edited", async () => {
    const { store } = await opened({ kind: "template", id: "shop" });
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "idle", canvas: { frame: "gold" } });
    store.setFrame("oak");
    expect(store.getSnapshot().saveStatus).toBe("unsaved");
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

  it("saves only on request, and only when something changed", async () => {
    const { store, operations, unsubscribe } = await opened();
    await store.save();
    store.setTitle("a");
    await vi.runAllTimersAsync();
    unsubscribe();
    expect(operations.save).not.toHaveBeenCalled();
    await store.save();
    expect(operations.save).toHaveBeenCalledExactlyOnceWith(saved.id, { title: "a" });
    expect(store.getSnapshot().saveStatus).toBe("saved");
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
    await store.save();
    expect(getToasts()).toMatchObject([{ kind: "error" }]);
    unsubscribe();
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

  it("still warns after the editor is hidden", async () => {
    const { store, unsubscribe, warns } = await opened();
    store.setTitle("a");
    unsubscribe();
    expect(warns()).toBe(true);
  });
});

describe("leaving with unsaved input", () => {
  async function opened() {
    const navigation = Object.assign(new EventTarget(), { traverseTo: vi.fn() });
    const link = {
      target: "",
      origin: "http://app",
      pathname: "/canvases",
      search: "",
      hash: "",
      hasAttribute: (name: string) => name === "download" && downloads,
    };
    let downloads = false;
    const page = Object.assign(new EventTarget(), {
      navigation,
      location: { origin: "http://app" },
      closest: () => link,
    });
    vi.stubGlobal("window", page);
    const context = setup({ kind: "saved", id: saved.id }, saved);
    const unsubscribe = context.store.subscribe(() => {});
    await settle();
    const click = () => {
      const keys = { button: 0, metaKey: false, ctrlKey: false, shiftKey: false, altKey: false };
      const event = Object.assign(new Event("click", { cancelable: true }), keys);
      page.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const goBack = () => {
      const traversal = { navigationType: "traverse", destination: { key: "previous" } };
      const event = Object.assign(new Event("navigate", { cancelable: true }), traversal);
      navigation.dispatchEvent(event);
      return event.defaultPrevented;
    };
    const makeDownload = () => (downloads = true);
    return { ...context, unsubscribe, click, goBack, navigation, makeDownload };
  }

  it("does not ask when everything is saved", async () => {
    const { confirm, click, goBack } = await opened();
    expect(click()).toBe(false);
    expect(goBack()).toBe(false);
    expect(confirm).not.toHaveBeenCalled();
  });

  it("does not ask for a download", async () => {
    const { store, click, makeDownload } = await opened();
    store.setTitle("a");
    makeDownload();
    expect(click()).toBe(false);
  });

  it("stays with the input when refused", async () => {
    const { store, confirm, navigate, click } = await opened();
    store.setTitle("a");
    expect(click()).toBe(true);
    await settle();
    expect(confirm).toHaveBeenCalledTimes(1);
    expect(navigate).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "unsaved", canvas: { title: "a" } });
  });

  it("drops the input and moves on when agreed", async () => {
    const { store, operations, confirm, navigate, click, unsubscribe } = await opened();
    confirm.mockResolvedValue(true);
    store.setTitle("a");
    click();
    await settle();
    expect(navigate).toHaveBeenCalledExactlyOnceWith("/canvases");
    unsubscribe();
    store.subscribe(() => {});
    await settle();
    expect(operations.save).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "saved", canvas: { title: saved.title } });
  });

  it("does not write what was dropped while an earlier save was running", async () => {
    const { store, operations, confirm, click } = await opened();
    confirm.mockResolvedValue(true);
    let finish: (failure: null) => void = () => {};
    operations.save.mockImplementationOnce(() => new Promise((resolve) => (finish = resolve)));
    store.setTitle("a");
    void store.save();
    store.setTitle("dropped");
    void store.save();
    click();
    await settle();
    finish(null);
    await settle();
    expect(operations.save).toHaveBeenCalledTimes(1);
  });

  it("asks on going back, and goes back afterwards", async () => {
    const { store, confirm, navigation, goBack } = await opened();
    confirm.mockResolvedValue(true);
    store.setTitle("a");
    expect(goBack()).toBe(true);
    await settle();
    expect(navigation.traverseTo).toHaveBeenCalledExactlyOnceWith("previous");
  });

  it("withdraws the question when the editor is left", async () => {
    const { store, confirm, click, unsubscribe } = await opened();
    confirm.mockImplementation(() => new Promise(() => {}));
    store.setTitle("a");
    click();
    unsubscribe();
    expect(confirm.mock.lastCall?.[1].signal.aborted).toBe(true);
  });
});

describe("sharing", () => {
  async function opened(source: CanvasSource, stored: LeanCanvas | null = null) {
    const context = setup(source, stored);
    context.store.subscribe(() => {});
    await settle();
    return context;
  }

  it("issues the link of a saved canvas", async () => {
    const { store, operations } = await opened({ kind: "blank" });
    store.setTitle("a");
    await store.save();
    await store.share();
    expect(operations.share).toHaveBeenCalledExactlyOnceWith("issued");
    expect(store.getSnapshot().canvas?.shareToken).toBe("token");
  });

  it("asks to save first, without saving by itself", async () => {
    const { store, operations } = await opened({ kind: "blank" });
    store.setTitle("a");
    await store.share();
    expect(operations.create).not.toHaveBeenCalled();
    expect(operations.share).not.toHaveBeenCalled();
    expect(getToasts().at(-1)?.message).toBe("保存すると共有できます");
  });

  it("drops the token when sharing is stopped", async () => {
    const { store, operations } = await opened(
      { kind: "saved", id: "issued" },
      { ...saved, id: "issued", shareToken: "token" },
    );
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
    await vi.runAllTimersAsync();
    expect(onUnauthorized).not.toHaveBeenCalled();
    expect(operations.create).not.toHaveBeenCalled();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "unsaved" });
    expect(store.getSnapshot().signInNeeded).toBeFalsy();
  });

  it("asks to sign in on save, and does not share", async () => {
    const { store, operations } = await guest();
    store.setTitle("a");
    await store.save();
    expect(store.getSnapshot().signInNeeded).toBe(true);
    store.dismissSignIn();
    await store.share();
    expect(operations.share).not.toHaveBeenCalled();
  });

  it("stores the input once signed in, even in a new editor", async () => {
    const before = await guest();
    before.store.setTitle("kept");
    await before.store.save();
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
    store.prepareSignIn();
    unsubscribe();
    operations.checkSignedIn.mockResolvedValue(null);
    store.subscribe(() => {});
    await settle();
    expect(operations.create).toHaveBeenCalledTimes(1);
  });

  it("does not store the input again after another tab has stored it", async () => {
    const before = await guest();
    before.store.setTitle("kept");
    before.store.prepareSignIn();
    before.unsubscribe();

    const other = setup({ kind: "blank" });
    other.store.subscribe(() => {});
    await settle();
    expect(other.operations.create).toHaveBeenCalledTimes(1);

    before.operations.checkSignedIn.mockResolvedValue(null);
    before.store.subscribe(() => {});
    await settle();
    expect(before.operations.create).not.toHaveBeenCalled();
  });

  it("does not save a restored draft that was never asked to be saved", async () => {
    const before = await guest();
    before.store.setTitle("kept");
    before.unsubscribe();

    const { store, operations } = setup({ kind: "blank" });
    store.subscribe(() => {});
    await settle();
    expect(store.getSnapshot()).toMatchObject({ saveStatus: "unsaved", canvas: { title: "kept" } });
    expect(operations.create).not.toHaveBeenCalled();
  });

  it("does not put a draft into another template", async () => {
    const { store } = await guest();
    store.setTitle("kept");
    expect(readDraft({ kind: "template", id: "cafe" })).toBeUndefined();
  });
});

it("tells in a popup that saving was rate limited, and keeps the input unsaved", async () => {
  const { store, operations } = setup({ kind: "saved", id: saved.id }, saved);
  operations.save.mockResolvedValue("rateLimited");
  const unsubscribe = store.subscribe(() => {});
  await vi.waitFor(() => expect(store.getSnapshot().status).toBe("ready"));
  store.setTitle("new");

  await store.save();

  expect(getConfirmation()?.noLabel).toBeNull();
  expect(store.getSnapshot().saveStatus).toBe("unsaved");
  answer(getConfirmation()!.id, true);
  unsubscribe();
});
