import Link from "next/link";
import type { Version } from "@/features/canvas/models/revision";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Store = {
  revert: (version: Version) => Promise<void>;
};

type Props = {
  backHref: string;
  /** The version shown, which is left out until the history has been read. */
  version?: Version;
  reverting: boolean;
  /** On a narrow screen, there is nothing to revert to while the versions are being picked. */
  tab: "pick" | "look";
  store: Store;
};

export function CanvasHistoryHeader({ backHref, version, reverting, tab, store }: Props) {
  return (
    <header className={`${styles.header} ${tab === "pick" ? styles.picking : ""}`}>
      <Link href={backHref} className={styles.back}>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M19 12H5M11 6l-6 6 6 6" />
        </svg>
        {i18n("canvas.history.back", "ja")}
      </Link>
      <div className={styles.bar}>
        {version && !version.current && (
          <button
            type="button"
            className={`${styles.revert} cta`}
            disabled={reverting}
            onClick={() => void store.revert(version)}
          >
            {i18n("canvas.history.revert", "ja")}
          </button>
        )}
      </div>
    </header>
  );
}
