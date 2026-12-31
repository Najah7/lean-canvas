"use client";

import { useSyncExternalStore, type ReactNode } from "react";
import { ViewTabs } from "@/features/canvas/components/ViewTabs";
import { revisions2versions, type CurrentCanvas, type Revision } from "@/features/canvas/models/revision";
import { Footer } from "@/shared/components";
import { i18n } from "@/i18n";
import { useHistoryStore } from "./hooks/useHistoryStore";
import {
  CanvasHistoryHeader,
  DiffToggle,
  HistoryPanel,
  VersionList,
  VersionPreview,
  VersionPreviewPlaceholder,
} from "./parts";
import { INITIAL, type HistoryOperations } from "./store";
import styles from "./index.module.css";

const TABS = [
  { key: "pick", label: i18n("canvas.history.pick", "ja") },
  { key: "look", label: i18n("canvas.history.look", "ja") },
] as const;

const getServerSnapshot = () => INITIAL;

type Props = {
  backHref: string;
  /** Null until the history has been read. */
  history: { canvas: CurrentCanvas; revisions: readonly Revision[]; now: Date } | null;
  operations: HistoryOperations;
  /** Shown instead of the history when it cannot be read. */
  children?: ReactNode;
};

export function CanvasHistory({ backHref, history, operations, children }: Props) {
  const store = useHistoryStore(operations);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);

  const versions = history ? revisions2versions(history.revisions, history.canvas) : [];
  const version = versions.find(({ key }) => key === state.selected) ?? versions.at(0);

  return (
    <div className={styles.page}>
      <CanvasHistoryHeader
        backHref={backHref}
        version={version}
        reverting={state.reverting}
        tab={state.tab}
        store={store}
      />
      {children ? (
        <main className={styles.message}>{children}</main>
      ) : (
        <>
          <ViewTabs tabs={TABS} value={state.tab} onChange={store.setTab} />
          <main className={`${styles.split} ${state.tab === "pick" ? styles.showPick : styles.showLook}`}>
            <div className={styles.preview}>
              {history && version ? (
                <VersionPreview version={version} showDiff={state.showDiff} now={history.now} />
              ) : (
                <VersionPreviewPlaceholder />
              )}
            </div>
            <div className={styles.side}>
              <HistoryPanel>
                {history && (
                  <>
                    <VersionList
                      versions={versions}
                      selected={version?.key ?? ""}
                      state={state}
                      now={history.now}
                      store={store}
                    />
                    <DiffToggle checked={state.showDiff} onChange={store.setShowDiff} />
                  </>
                )}
              </HistoryPanel>
            </div>
          </main>
        </>
      )}
      <Footer />
      <div role="status" className={styles.status}>
        {state.notice && (
          <p className={`${styles.notice} linen`}>
            {state.notice.kind === "failed"
              ? i18n("canvas.history.revertFailed", "ja")
              : i18n(
                  "canvas.history.reverted",
                  "ja",
                )(
                  i18n("canvas.history.dateTime", "ja")(
                    new Date(state.notice.at),
                    history?.now ?? new Date(state.notice.at),
                  ),
                )}
          </p>
        )}
      </div>
    </div>
  );
}
