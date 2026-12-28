import Link from "next/link";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

export function EmptyState({ hasCanvases }: { hasCanvases: boolean }) {
  return (
    <div className={styles.empty}>
      <p>{hasCanvases ? t.noMatch : t.none}</p>
      {!hasCanvases && (
        <Link className={`${styles.start} cta`} href="/canvas">
          {t.start}
        </Link>
      )}
    </div>
  );
}
