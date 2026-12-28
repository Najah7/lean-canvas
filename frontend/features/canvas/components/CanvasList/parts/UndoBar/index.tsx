"use client";

import { useEffect, useRef } from "react";
import { i18n } from "./i18n";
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
  const buttonRef = useRef<HTMLButtonElement>(null);

  // The button that was pressed to delete is gone, so the focus needs a new place.
  useEffect(() => {
    if (id !== null) buttonRef.current?.focus();
  }, [id]);

  return (
    // Stays mounted, because a live region added together with its text is not announced.
    <div aria-live="polite">
      {id !== null && (
        <div className={`${styles.bar} linen`}>
          <p className={styles.message}>{i18n("ja", "deleted")(name)}</p>
          <button ref={buttonRef} type="button" className={styles.undo} onClick={async () => returnFocusTo(await store.undo())}>
            {i18n("ja", "undo")}
          </button>
        </div>
      )}
    </div>
  );
}
