"use client";

import { useState } from "react";
import type { SaveControl } from "@/features/canvas/models/save";
import { i18n } from "./i18n";
import styles from "./index.module.css";

export function Toolbar({ progress, save }: { progress: string; save?: SaveControl }) {
  // A counter rather than a boolean, so that every press restarts the display time.
  const [notice, setNotice] = useState(0);

  const showNotice = () => setNotice((count) => count + 1);

  return (
    <div className={styles.toolbar}>
      <p aria-live="polite" className={styles.progress}>
        {progress}
      </p>
      <div className={styles.actions}>
        {save && (
          <>
            <p aria-live="polite" className={styles.saveStatus}>
              {i18n("ja", "saveStatus")[save.status]}
            </p>
            <button type="button" className={styles.button} onClick={save.onSave} disabled={save.status !== "unsaved"}>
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
        <button type="button" className={`${styles.button} ${styles.share} cta`} onClick={showNotice}>
          {i18n("ja", "share")}
        </button>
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
