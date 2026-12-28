"use client";

import { useId, useState } from "react";
import type { SaveStatus } from "@/features/canvas/models/save";
import { i18n } from "./i18n";
import { SharePopover } from "./parts";
import styles from "./index.module.css";

type Store = {
  save: () => Promise<void>;
  share: () => Promise<void>;
  unshare: () => Promise<void>;
};

type Props = {
  progress: string;
  saveStatus?: SaveStatus;
  /** Left out while there is no canvas to share. */
  canvasId?: string;
  shareToken?: string;
  store?: Store;
};

export function Toolbar({ progress, saveStatus, canvasId, shareToken, store }: Props) {
  const shareId = useId();
  // A counter rather than a boolean, so that every press restarts the display time.
  const [notice, setNotice] = useState(0);

  const showNotice = () => setNotice((count) => count + 1);

  return (
    <div className={styles.toolbar}>
      <p aria-live="polite" className={styles.progress}>
        {progress}
      </p>
      <div className={styles.actions}>
        {store && saveStatus && (
          <>
            <p aria-live="polite" className={styles.saveStatus}>
              {i18n("ja", "saveStatus")[saveStatus]}
            </p>
            <button type="button" className={styles.button} onClick={() => void store.save()} disabled={saveStatus !== "unsaved"}>
              {i18n("ja", "save")}
            </button>
          </>
        )}
        <button type="button" className={styles.button} onClick={showNotice}>
          {i18n("ja", "png")}
        </button>
        <button type="button" className={styles.button} onClick={showNotice}>
          {i18n("ja", "pdf")}
        </button>
        <button
          type="button"
          className={`${styles.button} ${styles.share} cta`}
          popoverTarget={shareId}
          disabled={!store || !canvasId}
        >
          {i18n("ja", "share")}
        </button>
        {store && canvasId && (
          <SharePopover id={shareId} canvasId={canvasId} shareToken={shareToken} store={store} />
        )}
        <p aria-live="polite" className={styles.notice}>
          {notice > 0 && (
            <span key={notice} onAnimationEnd={() => setNotice(0)}>
              {i18n("ja", "notReady")}
            </span>
          )}
        </p>
      </div>
    </div>
  );
}
