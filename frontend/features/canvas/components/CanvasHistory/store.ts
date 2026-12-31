import { title2fittingTitle } from "@/features/canvas/models/limits";
import type { CanvasContent } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import type { Version } from "@/features/canvas/models/revision";
import type { ConfirmOptions } from "@/shared/confirm";
import { i18n } from "@/i18n";

export type HistoryTab = "pick" | "look";

export const PAGE_SIZE = 50;

/** Each resolves after the history shows the result. */
export type HistoryOperations = {
  revert(revisionId: string): Promise<CanvasFailure | null>;
  /** Left out where nothing can be stored. */
  copy?(content: CanvasContent): Promise<{ id: string } | { failure: CanvasFailure }>;
};

export type HistoryState = {
  /** Null for the newest, which is the canvas as it is now. */
  selected: string | null;
  showDiff: boolean;
  tab: HistoryTab;
  expanded: readonly string[];
  shown: number;
  reverting: boolean;
  /** The result of the last revert, until the next thing is done. */
  notice: { kind: "reverted"; at: string } | { kind: "failed" } | null;
};

export const INITIAL: HistoryState = {
  selected: null,
  showDiff: true,
  tab: "pick",
  expanded: [],
  shown: PAGE_SIZE,
  reverting: false,
  notice: null,
};

export type HistoryMessage = "copyFailed" | "exampleCopy" | "unauthorized" | "rateLimited";

type Options = {
  operations: HistoryOperations;
  confirm: (options: ConfirmOptions) => Promise<boolean>;
  report: (message: HistoryMessage) => void;
  navigate: (path: string) => void;
};

export type HistoryStore = ReturnType<typeof createHistoryStore>;

export function createHistoryStore({ operations, confirm, report, navigate }: Options) {
  let state = INITIAL;
  let copying = false;
  const listeners = new Set<() => void>();

  function set(change: Partial<HistoryState>) {
    state = { ...state, ...change };
    listeners.forEach((listener) => listener());
  }

  /** What the user does next takes the notice away. */
  function act(change: Partial<HistoryState>) {
    set({ notice: null, ...change });
  }

  function reportFailure(failure: CanvasFailure, otherwise: HistoryMessage) {
    report(failure === "requestFailed" ? otherwise : failure);
  }

  function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
      listeners.delete(listener);
      // The page was left or hidden, and is opened anew when the user comes back.
      if (listeners.size === 0) state = { ...INITIAL, reverting: state.reverting };
    };
  }

  const select = (key: string) => act({ selected: key, tab: "look" });
  const setShowDiff = (showDiff: boolean) => act({ showDiff });
  const setTab = (tab: HistoryTab) => act({ tab });
  const showMore = () => act({ shown: state.shown + PAGE_SIZE });
  const toggleExpanded = (key: string) =>
    act({
      expanded: state.expanded.includes(key)
        ? state.expanded.filter((other) => other !== key)
        : [...state.expanded, key],
    });

  async function revert(version: Version) {
    if (state.reverting || version.revisionId === null) return;
    // Set before asking, so that a second press cannot start another.
    act({ reverting: true });
    const date = i18n("canvas.history.dateTime", "ja")(new Date(version.at), new Date());
    const agreed = await confirm({
      title: i18n("canvas.history.confirmTitle", "ja")(date),
      body: i18n("canvas.history.confirmBody", "ja"),
      yesLabel: i18n("canvas.history.confirmYes", "ja"),
      noLabel: i18n("canvas.history.confirmNo", "ja"),
      tone: "normal",
    });
    if (!agreed) return set({ reverting: false });

    const failure = await operations.revert(version.revisionId);
    if (!failure) return set({ reverting: false, selected: null, notice: { kind: "reverted", at: version.at } });
    set({ reverting: false, notice: { kind: "failed" } });
    if (failure !== "requestFailed") report(failure);
  }

  async function copy(content: CanvasContent) {
    act({});
    if (!operations.copy) return report("exampleCopy");
    if (copying) return;
    copying = true;
    const result = await operations.copy({ ...content, title: title2fittingTitle(content.title) });
    copying = false;
    if ("failure" in result) reportFailure(result.failure, "copyFailed");
    else navigate(`/canvases/${encodeURIComponent(result.id)}`);
  }

  return {
    subscribe,
    getSnapshot: () => state,
    select,
    setShowDiff,
    setTab,
    showMore,
    toggleExpanded,
    revert,
    copy,
  };
}
