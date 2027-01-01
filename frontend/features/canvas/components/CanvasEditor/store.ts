import { TEMPLATES } from "@/features/canvas/data/templates";
import {
  canvas2content,
  createCanvas,
  emptyContent,
  hasText,
  content2patch,
  type CanvasContent,
  type CanvasField,
  type CanvasPatch,
  type Canvas,
} from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { findTooLongField } from "@/features/canvas/models/limits";
import type { SaveStatus } from "@/features/canvas/models/save";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import type { ConfirmOptions } from "@/shared/confirm";
import { setReturnPath } from "@/shared/navigation/returnPath";
import { toast } from "@/shared/notification/toast";
import { i18n } from "@/i18n";
import { readDraft, removeDraft, writeDraft } from "./draftStorage";
import type { CanvasSource } from "./source";

export type EditorState = {
  saveStatus: SaveStatus;
  /** Set when something asked for needs an account. */
  signInNeeded?: boolean;
} & ({ status: "loading" | "missing"; canvas: null } | { status: "ready"; canvas: Canvas });

export const LOADING: EditorState = { status: "loading", canvas: null, saveStatus: "idle" };
const MISSING: EditorState = { status: "missing", canvas: null, saveStatus: "idle" };

export type OpenResult = { canvas: Canvas } | { failure: CanvasFailure | "missing" };
export type CreateResult = { canvas: Canvas } | { failure: CanvasFailure };

export type ShareResult = { shareToken: string | undefined } | { failure: CanvasFailure };

export type EditorOperations = {
  checkSignedIn(): Promise<CanvasFailure | null>;
  open(id: string): Promise<OpenResult>;
  create(canvas: Canvas): Promise<CreateResult>;
  save(id: string, changes: CanvasPatch): Promise<CanvasFailure | null>;
  share(id: string): Promise<ShareResult>;
  unshare(id: string): Promise<CanvasFailure | null>;
};

type Options = {
  source: CanvasSource;
  operations: EditorOperations;
  /** Called when a new canvas has been stored and has its id. */
  onCreate: (id: string) => void;
  onUnauthorized: () => void;
  confirm: (options: ConfirmOptions, extra: { signal: AbortSignal }) => Promise<boolean>;
  /** Moves to the screen the user asked for, once leaving has been confirmed. */
  navigate: (path: string) => void;
};

// These take the draft along, so nothing is lost by moving to them.
const SIGN_IN_PATHS = ["/login", "/signup"];

// Declared here, because not every supported browser has the Navigation API.
type Navigation = EventTarget & { traverseTo(key: string): unknown };
type Traversal = Event & { navigationType: string; destination: { key: string } };

const window2navigation = (target: Window) => (target as Window & { navigation?: Navigation }).navigation;

export type CanvasStore = ReturnType<typeof createCanvasStore>;

function source2content(source: CanvasSource): CanvasContent | undefined {
  if (source.kind === "blank") return emptyContent(source.canvasKind);
  return TEMPLATES.find(({ id }) => id === source.id)?.content;
}

function source2path(source: CanvasSource): string {
  if (source.kind === "template") return `/canvases/new?template=${encodeURIComponent(source.id)}`;
  return `/canvases/new?kind=${(source.kind === "blank" && source.canvasKind) || "lean"}`;
}

export function createCanvasStore({ source, operations, onCreate, onUnauthorized, confirm, navigate }: Options) {
  let state = LOADING;
  let savedId = source.kind === "saved" ? source.id : null;
  // Count the changes, so that input made during a save is not taken as saved.
  let version = 0;
  let savedVersion = 0;
  // Only these are sent, so that what was changed elsewhere survives. Each keeps the version of its last change.
  const unsent = new Map<CanvasField, number>();
  let inFlight: Promise<void> | null = null;
  let openings = 0;
  // Someone who is not signed in can write a new canvas, but it cannot be stored yet.
  let guest = false;
  // Set when signing in was asked for in order to save, which is then done without asking again.
  let saveAfterSignIn = false;
  // Set while the input is also in the draft storage, where another tab can take it over.
  let draftKept = false;
  let asking: AbortController | null = null;
  const listeners = new Set<() => void>();

  function set(next: EditorState) {
    state = next;
    listeners.forEach((listener) => listener());
  }

  function warnBeforeUnload(event: BeforeUnloadEvent) {
    event.preventDefault();
  }

  function isUnsaved() {
    return version !== savedVersion && state.canvas !== null && (savedId !== null || hasText(state.canvas));
  }

  // Not tied to the subscription: closing the tab loses the input of a hidden page too.
  function guardUnload() {
    if (typeof window === "undefined") return;
    if (isUnsaved()) window.addEventListener("beforeunload", warnBeforeUnload);
    else window.removeEventListener("beforeunload", warnBeforeUnload);
  }

  function setSaveStatus(saveStatus: SaveStatus) {
    if (state.status === "ready") set({ ...state, saveStatus });
  }

  function keepDraft() {
    if (state.status === "ready" && hasText(state.canvas)) {
      draftKept = writeDraft({ source, content: canvas2content(state.canvas), saveAfterSignIn });
    }
  }

  function becomeGuest() {
    guest = true;
    keepDraft();
    setSaveStatus(version === savedVersion ? "idle" : "unsaved");
  }

  async function persist(): Promise<void> {
    const { canvas } = state;
    const sending = version;
    if (!canvas || sending === savedVersion) return;
    if (savedId === null && guest) return;
    // Choosing a frame alone must not leave an empty canvas in the list.
    if (savedId === null && !hasText(canvas)) return;
    const tooLong = findTooLongField(canvas);
    if (tooLong) {
      const name = tooLong.name ?? i18n("canvas.form.titleLabel", "ja");
      setSaveStatus("unsaved");
      toast.error(i18n("canvas.editor.tooLong", "ja")(name, tooLong.max));
      return;
    }
    setSaveStatus("saving");
    let failure: CanvasFailure | null = null;
    if (savedId === null) {
      const result = await operations.create(canvas);
      if ("failure" in result) failure = result.failure;
      else {
        const { id, createdAt } = result.canvas;
        savedId = id;
        removeDraft(source);
        if (state.canvas) set({ ...state, canvas: { ...state.canvas, id, createdAt } });
        // After leaving, the address bar belongs to another screen.
        if (listeners.size > 0) onCreate(id);
      }
    } else {
      failure = await operations.save(savedId, content2patch(canvas, unsent.keys()));
    }

    if (failure === "unauthorized" && savedId === null) {
      becomeGuest();
      return;
    }

    if (failure) {
      // The input stays on screen, so notify instead of leaving the page.
      setSaveStatus("unsaved");
      if (failure === "rateLimited") showRateLimited();
      else
        toast.error(i18n(failure === "unauthorized" ? "canvas.editor.signInAgain" : "canvas.editor.saveFailed", "ja"));
      return;
    }
    savedVersion = Math.max(savedVersion, sending);
    for (const [field, changed] of unsent) if (changed <= sending) unsent.delete(field);
    guardUnload();
    setSaveStatus(version === savedVersion ? "saved" : "unsaved");
  }

  function start(): Promise<void> {
    const request: Promise<void> = persist().finally(() => {
      if (inFlight === request) inFlight = null;
    });
    inFlight = request;
    return request;
  }

  /** Saves one at a time, so that a new canvas is not created twice. */
  function flush(): Promise<void> {
    return inFlight ? inFlight.then(flush) : start();
  }

  /** The save the user asks for, which is answered with a prompt to sign in when there is no account. */
  async function save(): Promise<void> {
    await flush();
    if (guest && state.status === "ready") set({ ...state, signInNeeded: true });
  }

  function discard() {
    savedVersion = version;
    unsent.clear();
    // A stored canvas has no draft, so one found now is the input of another tab.
    if (savedId === null) removeDraft(source);
    guardUnload();
  }

  async function askBeforeLeaving(leave: () => void) {
    if (asking) return;
    asking = new AbortController();
    const options: ConfirmOptions = {
      title: i18n("canvas.editor.leaveTitle", "ja"),
      body: i18n("canvas.editor.leaveBody", "ja"),
      yesLabel: i18n("canvas.editor.leaveYes", "ja"),
      noLabel: i18n("canvas.editor.leaveNo", "ja"),
      tone: "danger",
    };
    const agreed = await confirm(options, { signal: asking.signal });
    asking = null;
    if (!agreed) return;
    discard();
    leave();
  }

  // Listened on the window in the capture phase, to run before the router follows the link.
  function interceptLink(event: MouseEvent) {
    if (!isUnsaved() || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const link = (event.target as Element).closest?.<HTMLAnchorElement>("a[href]");
    // Leaving the site unloads the page, which the browser warns about by itself.
    if (!link || link.target === "_blank" || link.hasAttribute("download") || link.origin !== window.location.origin)
      return;
    if (guest && savedId === null && SIGN_IN_PATHS.includes(link.pathname)) return;
    // Stopped before asking, because the screen cannot be held once the handler returns.
    event.preventDefault();
    void askBeforeLeaving(() => navigate(link.pathname + link.search + link.hash));
  }

  function interceptTraversal(event: Event) {
    const { navigationType, destination, cancelable } = event as Traversal;
    if (navigationType !== "traverse" || !cancelable || !isUnsaved()) return;
    event.preventDefault();
    void askBeforeLeaving(() => void window2navigation(window)?.traverseTo(destination.key));
  }

  /** Saves first, so that the history starts from what is on screen. */
  async function openHistory() {
    if (savedId === null) {
      toast.info(i18n("canvas.history.none", "ja"));
      return;
    }
    const path = `/canvases/${encodeURIComponent(savedId)}/history`;
    await flush();
    if (isUnsaved()) await askBeforeLeaving(() => navigate(path));
    else navigate(path);
  }

  function fail(failure: CanvasFailure) {
    if (failure === "unauthorized") onUnauthorized();
    else toast.error(i18n("canvas.loadFailed", "ja"));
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
      const content = draft?.content ?? source2content(source);
      if (!content) {
        set(MISSING);
        return;
      }
      if (draft) {
        draftKept = true;
        version++;
        saveAfterSignIn = draft.saveAfterSignIn;
      }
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
    // Gone when a tab opened by the signup mail has already stored it. Saving here too would make a copy.
    if (draftKept && !readDraft(source)) saveAfterSignIn = false;
    if (!saveAfterSignIn) return;
    saveAfterSignIn = false;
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
    toast.error(i18n(failure === "unauthorized" ? "canvas.editor.signInAgain" : "canvas.editor.shareFailed", "ja"));
  }

  async function share() {
    // Otherwise whoever follows the link would not see what is on screen.
    if (savedId === null || version !== savedVersion) {
      toast.info(i18n("canvas.editor.saveBeforeSharing", "ja"));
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
    saveAfterSignIn = true;
    keepDraft();
    setReturnPath(source2path(source));
    dismissSignIn();
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    const target = typeof window === "undefined" ? null : window;
    target?.addEventListener("keydown", saveByKey);
    target?.addEventListener("click", interceptLink, true);
    if (target) window2navigation(target)?.addEventListener("navigate", interceptTraversal);
    // Next.js keeps hidden pages alive, and the list may have changed this canvas meanwhile.
    void open();
    return () => {
      listeners.delete(listener);
      target?.removeEventListener("keydown", saveByKey);
      target?.removeEventListener("click", interceptLink, true);
      if (target) window2navigation(target)?.removeEventListener("navigate", interceptTraversal);
      // The question is about a screen that is gone.
      asking?.abort();
    };
  }

  return {
    getSnapshot: () => state,
    getSavedId: () => savedId,
    subscribe,
    setTitle,
    setBlock,
    setFrame,
    save,
    openHistory,
    share,
    unshare,
    dismissSignIn,
    prepareSignIn,
  };
}
