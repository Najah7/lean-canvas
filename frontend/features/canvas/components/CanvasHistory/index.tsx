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
  /** Shown while there is no history. */
  children?: ReactNode;
};

export function CanvasHistory({ backHref, history, operations, children }: Props) {
  const store = useHistoryStore(operations);
  const state = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);

  const versions = history ? revisions2versions(history.revisions, history.canvas) : [];
  const version = versions.find(({ key }) => key === state.selected) ?? versions.at(0);

  return (
    <div className={styles.page}>
      <CanvasHistoryHeader backHref={backHref} version={version} reverting={state.reverting} tab={state.tab} store={store} />
      {history ? (
        <>
          <ViewTabs tabs={TABS} value={state.tab} onChange={store.setTab} />
          <main className={`${styles.split} ${state.tab === "pick" ? styles.showPick : styles.showLook}`}>
            <div className={styles.preview}>
              {version && <VersionPreview version={version} showDiff={state.showDiff} now={history.now} />}
            </div>
            <div className={styles.side}>
              <HistoryPanel>
                <VersionList
                  versions={versions}
                  selected={version?.key ?? ""}
                  state={state}
                  now={history.now}
                  store={store}
                />
                <DiffToggle checked={state.showDiff} onChange={store.setShowDiff} />
              </HistoryPanel>
            </div>
          </main>
        </>
      ) : (
        <main className={styles.message}>{children}</main>
      )}
      <Footer />
      <div role="status" className={styles.status}>
        {state.notice && (
          <p className={`${styles.notice} linen`}>
            {state.notice.kind === "failed"
              ? i18n("canvas.history.revertFailed", "ja")
              : i18n("canvas.history.reverted", "ja")(
                  i18n("canvas.history.dateTime", "ja")(new Date(state.notice.at), history?.now ?? new Date(state.notice.at)),
                )}
          </p>
        )}
      </div>
    </div>
  );
}
