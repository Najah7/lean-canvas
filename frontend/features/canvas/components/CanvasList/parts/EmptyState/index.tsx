import Link from "next/link";
import { i18n } from "./i18n";
import styles from "./index.module.css";

export function EmptyState({ hasCanvases }: { hasCanvases: boolean }) {
  return (
    <div className={styles.empty}>
      <p>{hasCanvases ? i18n("ja", "noMatch") : i18n("ja", "none")}</p>
      {!hasCanvases && (
        <Link className={`${styles.start} cta`} href="/canvas">
          {i18n("ja", "start")}
        </Link>
      )}
    </div>
  );
}
