import { TEMPLATES } from "@/features/canvas/data/templates";
import {
  contentOf,
  createCanvas,
  emptyContent,
  hasText,
  pickFields,
  type CanvasContent,
  type CanvasField,
  type CanvasPatch,
  type LeanCanvas,
} from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import type { SaveStatus } from "@/features/canvas/models/save";
import { setReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { readDraft, removeDraft, writeDraft } from "./draftStorage";
import { i18n } from "./i18n";
import type { CanvasSource } from "./source";

// The first save is soon, so that a new canvas gets its id and shows up in the list.
export const CREATE_DELAY_MS = 1000;
// Long, because the server keeps a revision of every save that changes the text.
export const SAVE_DELAY_MS = 30_000;

export type EditorState = {
  saveStatus: SaveStatus;
  /** Set when something asked for needs an account. */
  signInNeeded?: boolean;
} & (
  | { status: "loading" | "missing"; canvas: null }
  | { status: "ready"; canvas: LeanCanvas }
);

export const LOADING: EditorState = { status: "loading", canvas: null, saveStatus: "idle" };
const MISSING: EditorState = { status: "missing", canvas: null, saveStatus: "idle" };

export type SaveOptions = {
  /** Set when the page may be closed before the request ends. */
  leaving: boolean;
};

export type OpenResult = { canvas: LeanCanvas } | { failure: CanvasFailure | "missing" };
export type CreateResult = { canvas: LeanCanvas } | { failure: CanvasFailure };

export type ShareResult = { shareToken: string | undefined } | { failure: CanvasFailure };

export type EditorOperations = {
  checkSignedIn(): Promise<CanvasFailure | null>;
  open(id: string): Promise<OpenResult>;
  create(canvas: LeanCanvas, options: SaveOptions): Promise<CreateResult>;
  save(id: string, changes: CanvasPatch, options: SaveOptions): Promise<CanvasFailure | null>;
  share(id: string): Promise<ShareResult>;
  unshare(id: string): Promise<CanvasFailure | null>;
};

type Options = {
  source: CanvasSource;
  operations: EditorOperations;
  /** Called when a new canvas has been stored and has its id. */
  onCreate: (id: string) => void;
  onUnauthorized: () => void;
};

export type CanvasStore = ReturnType<typeof createCanvasStore>;

function initialContent(source: CanvasSource): CanvasContent | undefined {
  if (source.kind === "blank") return emptyContent();
  return TEMPLATES.find(({ id }) => id === source.id)?.content;
}

export function createCanvasStore({ source, operations, onCreate, onUnauthorized }: Options) {
  let state = LOADING;
  let savedId = source.kind === "saved" ? source.id : null;
  // Count the changes, so that input made during a save is not taken as saved.
  let version = 0;
  let savedVersion = 0;
  let leftVersion = 0;
  // Only these are sent, so that what was changed elsewhere survives. Each keeps the version of its last change.
  const unsent = new Map<CanvasField, number>();
  let inFlight: Promise<void> | null = null;
  let openings = 0;
  // Someone who is not signed in can write a new canvas, but it cannot be stored yet.
  let guest = false;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const listeners = new Set<() => void>();

  function set(next: EditorState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function warnBeforeUnload(event: BeforeUnloadEvent) {
    event.preventDefault();
  }

  // Not tied to the subscription: closing the tab loses the input of a hidden page too.
  function guardUnload() {
    if (typeof window === "undefined") return;
    const unsaved =
      version !== savedVersion && state.canvas !== null && (savedId !== null || hasText(state.canvas));
    if (unsaved) window.addEventListener("beforeunload", warnBeforeUnload);
    else window.removeEventListener("beforeunload", warnBeforeUnload);
  }

  function setSaveStatus(saveStatus: SaveStatus) {
    if (state.status === "ready") set({ ...state, saveStatus });
  }

  function keepDraft() {
    if (state.status === "ready" && hasText(state.canvas)) writeDraft({ source, content: contentOf(state.canvas) });
  }

  function becomeGuest() {
    guest = true;
    keepDraft();
    setSaveStatus(version === savedVersion ? "idle" : "unsaved");
  }

  async function persist(leaving: boolean): Promise<void> {
    const { canvas } = state;
    const sending = version;
    if (!canvas || sending === savedVersion) return;
    if (savedId === null && guest) return;
    // Choosing a frame alone must not leave an empty canvas in the list.
    if (savedId === null && !hasText(canvas)) return;
    setSaveStatus("saving");
    let failure: CanvasFailure | null = null;
    if (savedId === null) {
      const result = await operations.create(canvas, { leaving });
      if ("failure" in result) failure = result.failure;
      else {
        const { id, createdAt } = result.canvas;
        savedId = id;
        removeDraft();
        if (state.canvas) set({ ...state, canvas: { ...state.canvas, id, createdAt } });
        // After leaving, the address bar belongs to another screen.
        if (listeners.size > 0) onCreate(id);
      }
    } else {
      failure = await operations.save(savedId, pickFields(canvas, unsent.keys()), { leaving });
    }

    if (failure === "unauthorized" && savedId === null) {
      becomeGuest();
      return;
    }

    if (failure) {
      // The input stays on screen, so notify instead of leaving the page.
      leftVersion = savedVersion;
      setSaveStatus("unsaved");
      toast.error(i18n("ja", failure === "unauthorized" ? "signInAgain" : "saveFailed"));
      return;
    }
    savedVersion = Math.max(savedVersion, sending);
    for (const [field, changed] of unsent) if (changed <= sending) unsent.delete(field);
    guardUnload();
    setSaveStatus(version === savedVersion ? "saved" : "unsaved");
  }

  function start(leaving: boolean): Promise<void> {
    const request: Promise<void> = persist(leaving).finally(() => {
      if (inFlight === request) inFlight = null;
    });
    inFlight = request;
    return request;
  }

  /** Saves one at a time, so that a new canvas is not created twice. */
  function flush(): Promise<void> {
    clearTimeout(timer);
    return inFlight ? inFlight.then(flush) : start(false);
  }

  /** The save the user asks for, which is answered with a prompt to sign in when there is no account. */
  async function save(): Promise<void> {
    await flush();
    if (guest && state.status === "ready") set({ ...state, signInNeeded: true });
  }

  function leave() {
    clearTimeout(timer);
    // There is nowhere to store it, and the draft already holds the input.
    if (guest && savedId === null) return;
    // Both "hidden" and "pagehide" fire when a tab is closed.
    if (version === savedVersion || version === leftVersion) return;
    leftVersion = version;
    // A running update cannot be waited for, because the page may be gone by then. A running creation must be.
    if (inFlight && savedId === null) void inFlight.then(() => start(true));
    else void start(true);
  }

  function leaveWhenHidden() {
    if (document.visibilityState === "hidden") leave();
  }

  function fail(failure: CanvasFailure) {
    if (failure === "unauthorized") onUnauthorized();
    else toast.error(i18n("ja", "loadFailed"));
  }

  // Listened on the window, because keys pressed while nothing is focused reach no element of the page.
  function saveByKey(event: KeyboardEvent) {
    if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return;
    if (state.status !== "ready") return;
    event.preventDefault();
    void save();
  }

  async function openSaved(id: string) {
    // Reloading would discard input that has not been saved yet.
    if (version !== savedVersion) return;
    const opening = ++openings;
    const result = await operations.open(id);
    if (opening !== openings || version !== savedVersion) return;
    if ("canvas" in result) set({ status: "ready", canvas: result.canvas, saveStatus: "saved" });
    else if (result.failure === "missing") set(MISSING);
    else fail(result.failure);
  }

  async function openNew() {
    const opening = ++openings;
    // Input already in this store is newer than any draft.
    if (version === savedVersion) {
      const draft = readDraft(source);
      const content = draft ?? initialContent(source);
      if (!content) {
        set(MISSING);
        return;
      }
      if (draft) version++;
      const canvas = createCanvas(content, new Date().toISOString());
      set({ status: "ready", canvas, saveStatus: draft ? "unsaved" : "idle" });
      guardUnload();
    }
    // Asked every time, because the user may be coming back from signing in.
    const failure = await operations.checkSignedIn();
    if (opening !== openings) return;
    if (failure === "unauthorized") {
      becomeGuest();
      return;
    }
    if (failure) fail(failure);
    guest = false;
    // What was written without an account is stored as soon as there is one.
    await flush();
  }

  function open() {
    if (inFlight) return;
    return savedId === null ? openNew() : openSaved(savedId);
  }

  function update(field: CanvasField, change: Partial<CanvasContent>) {
    if (state.status !== "ready") return;
    const canvas = { ...state.canvas, ...change, updatedAt: new Date().toISOString() };
    unsent.set(field, ++version);
    const willSave = savedId !== null || hasText(canvas);
    set({ status: "ready", canvas, saveStatus: willSave ? "unsaved" : "idle" });
    guardUnload();
    if (guest) keepDraft();
    clearTimeout(timer);
    if (willSave && !(guest && savedId === null)) timer = setTimeout(flush, savedId === null ? CREATE_DELAY_MS : SAVE_DELAY_MS);
  }

  function setTitle(title: string) {
    update("title", { title });
  }

  function setBlock(key: keyof CanvasContent["blocks"], value: string) {
    if (state.status !== "ready") return;
    update(key, { blocks: { ...state.canvas.blocks, [key]: value } });
  }

  function setFrame(frame: CanvasContent["frame"]) {
    update("frame", { frame });
  }

  function setShareToken(shareToken: string | undefined) {
    if (state.status === "ready") set({ ...state, canvas: { ...state.canvas, shareToken } });
  }

  function failToShare(failure: CanvasFailure) {
    toast.error(i18n("ja", failure === "unauthorized" ? "signInAgain" : "shareFailed"));
  }

  async function share() {
    // Saved first, so that whoever follows the link sees what is on screen.
    await save();
    if (guest && savedId === null) return;
    if (savedId === null) {
      // With text, the creation has failed and has already been reported.
      if (state.canvas && !hasText(state.canvas)) toast.info(i18n("ja", "writeBeforeSharing"));
      return;
    }
    const result = await operations.share(savedId);
    if ("failure" in result) failToShare(result.failure);
    else setShareToken(result.shareToken);
  }

  async function unshare() {
    if (savedId === null) return;
    const failure = await operations.unshare(savedId);
    if (failure) failToShare(failure);
    else setShareToken(undefined);
  }

  function dismissSignIn() {
    if (state.signInNeeded) set({ ...state, signInNeeded: false });
  }

  function prepareSignIn() {
    keepDraft();
    setReturnPath(source.kind === "template" ? `/canvases/new?template=${encodeURIComponent(source.id)}` : "/canvases/new");
    dismissSignIn();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const target = typeof window === "undefined" ? null : window;
    target?.addEventListener("pagehide", leave);
    target?.addEventListener("keydown", saveByKey);
    target?.document?.addEventListener("visibilitychange", leaveWhenHidden);
    // Next.js keeps hidden pages alive, and the list may have changed this canvas meanwhile.
    void open();
    return () => {
      listeners.delete(listener);
      target?.removeEventListener("pagehide", leave);
      target?.removeEventListener("keydown", saveByKey);
      target?.document?.removeEventListener("visibilitychange", leaveWhenHidden);
      // In-app navigation does not fire pagehide, so also save on unsubscribe.
      leave();
    };
  }

  return { getSnapshot: () => state, getSavedId: () => savedId, subscribe, setTitle, setBlock, setFrame, save, share, unshare, dismissSignIn, prepareSignIn };
}
