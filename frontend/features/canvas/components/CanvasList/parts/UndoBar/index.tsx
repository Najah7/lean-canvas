"use client";

import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Store = {
  undo: () => Promise<string | null>;
};

type Props = {
  /** Null when there is nothing to undo. */
  id: string | null;
  name: string;
  store: Store;
  returnFocusTo: (id: string | null) => void;
};

export function UndoBar({ id, name, store, returnFocusTo }: Props) {
  return (
    // Stays mounted, because a live region added together with its text is not announced.
    <div aria-live="polite">
      {id !== null && (
        <div className={`${styles.bar} linen`}>
          <p className={styles.message}>{i18n("canvas.list.deleted", "ja")(name)}</p>
          <button
            type="button"
            className={styles.undo}
            // The button that was pressed to delete is gone, so the focus needs a new place.
            autoFocus
            onClick={async () => returnFocusTo(await store.undo())}
          >
            {i18n("canvas.list.undo", "ja")}
          </button>
        </div>
      )}
    </div>
  );
}
