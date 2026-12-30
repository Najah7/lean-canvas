import { useId, type ReactNode } from "react";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function HistoryPanel({ children }: { children: ReactNode }) {
  const headingId = useId();

  return (
    <aside className={`${styles.panel} linen`} aria-labelledby={headingId}>
      <h2 id={headingId} className={styles.heading}>
        {i18n("canvas.history.heading", "ja")}
      </h2>
      {children}
    </aside>
  );
}
