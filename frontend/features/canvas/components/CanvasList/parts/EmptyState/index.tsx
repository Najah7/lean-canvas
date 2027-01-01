import Link from "next/link";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function EmptyState({ searched }: { searched: boolean }) {
  return (
    <div className={styles.empty}>
      <p>{searched ? i18n("canvas.list.noMatch", "ja") : i18n("canvas.list.none", "ja")}</p>
      {!searched && (
        <div className={styles.starts}>
          <Link className={`${styles.start} cta`} href="/canvases/new?kind=lean">
            {i18n("common.write.lean", "ja")}
          </Link>
          <Link className={`${styles.start} cta`} href="/canvases/new?kind=business">
            {i18n("common.write.business", "ja")}
          </Link>
        </div>
      )}
    </div>
  );
}
