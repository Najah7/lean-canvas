"use client";

import { useId, type RefObject } from "react";
import { ExportButtons } from "@/features/canvas/components/ExportButtons";
import type { SaveStatus } from "@/features/canvas/models/save";
import { i18n } from "@/i18n";
import { SharePopover } from "./parts";
import styles from "./index.module.css";

type Store = {
  save: () => Promise<void>;
  openHistory: () => Promise<void>;
  share: () => Promise<void>;
  unshare: () => Promise<void>;
};

type Props = {
  progress: string;
  saveStatus?: SaveStatus;
  title: string;
  /** Left out while there is nothing to export. */
  sheet?: RefObject<HTMLDivElement | null>;
  /** Left out while there is no canvas to share. */
  canvasId?: string;
  shareToken?: string;
  store?: Store;
};

export function Toolbar({ progress, saveStatus, title, sheet, canvasId, shareToken, store }: Props) {
  const shareId = useId();

  return (
    <div className={styles.toolbar}>
      <p aria-live="polite" className={styles.progress}>
        {progress}
      </p>
      <div className={styles.actions}>
        {store && saveStatus && (
          <p aria-live="polite" className={styles.saveStatus}>
            {i18n("canvas.toolbar.saveStatus", "ja")[saveStatus]}
          </p>
        )}
        <ExportButtons title={title} sheet={sheet} />
        {/* Wraps as one, so that these stay on one line on a narrow screen. */}
        <div className={styles.group}>
          <button
            type="button"
            className={`${styles.button} ${styles.primary} ${styles.onLight} brush blue`}
            popoverTarget={shareId}
            disabled={!store || !canvasId}
          >
            {i18n("canvas.share", "ja")}
          </button>
          <button
            type="button"
            className={`${styles.button} ${styles.primary} ${styles.onLight} brush mint`}
            onClick={() => void store?.openHistory()}
            disabled={!store}
          >
            {i18n("canvas.history.open", "ja")}
          </button>
          {store && saveStatus && (
            <button
              type="button"
              className={`${styles.button} ${styles.primary} cta`}
              onClick={() => void store.save()}
              disabled={saveStatus !== "unsaved"}
            >
              {i18n("canvas.toolbar.save", "ja")}
            </button>
          )}
        </div>
        {store && canvasId && (
          <SharePopover id={shareId} canvasId={canvasId} shareToken={shareToken} store={store} />
        )}
      </div>
    </div>
  );
}
