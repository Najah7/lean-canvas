"use client";

import { useEffect, useState } from "react";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

const NOTICE_MS = 2000;

export function Toolbar({ progress }: { progress: string }) {
  // A counter rather than a boolean, so that every press restarts the display time.
  const [notice, setNotice] = useState(0);

  useEffect(() => {
    if (notice === 0) return;
    const timer = setTimeout(() => setNotice(0), NOTICE_MS);
    return () => clearTimeout(timer);
  }, [notice]);

  const showNotice = () => setNotice((count) => count + 1);

  return (
    <div className={styles.toolbar}>
      <p aria-live="polite" className={styles.progress}>
        {progress}
      </p>
      <div className={styles.actions}>
        <button type="button" className={styles.button} onClick={showNotice}>
          {t.png}
        </button>
        <button type="button" className={styles.button} onClick={showNotice}>
          {t.pdf}
        </button>
        <button type="button" className={`${styles.button} ${styles.share} cta`} onClick={showNotice}>
          {t.share}
        </button>
        <p aria-live="polite" className={styles.notice}>
          {notice > 0 && <span key={notice}>{t.notReady}</span>}
        </p>
      </div>
    </div>
  );
}
