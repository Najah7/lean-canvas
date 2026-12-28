import Link from "next/link";
import { i18n } from "./i18n";
import styles from "./index.module.css";

export function EmptyState({ searched }: { searched: boolean }) {
  return (
    <div className={styles.empty}>
      <p>{searched ? i18n("ja", "noMatch") : i18n("ja", "none")}</p>
      {!searched && (
        <Link className={`${styles.start} cta`} href="/canvases/new">
          {i18n("ja", "start")}
        </Link>
      )}
    </div>
  );
}
