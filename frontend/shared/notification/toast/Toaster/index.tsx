"use client";

import { useSyncExternalStore } from "react";
import { i18n } from "@/i18n";
import { dismiss, getSnapshot, subscribe, type Toast } from "../store";
import styles from "./index.module.css";

const NONE: readonly Toast[] = [];
const getServerSnapshot = () => NONE;

/** Stays mounted while empty so that screen readers announce new toasts. */
export function Toaster() {
  const toasts = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  return (
    <div aria-live="polite" className={styles.toaster}>
      {toasts.map(({ id, kind, message }) => (
        <div key={id} className={`${styles.toast} ${styles[kind]}`}>
          <span aria-hidden="true" className={styles.icon}>
            {kind === "error" ? "!" : "i"}
          </span>
          <p>{message}</p>
          <button type="button" aria-label={i18n("common.close", "ja")} onClick={() => dismiss(id)}>
            ×
          </button>
        </div>
      ))}
    </div>
  );
}
