"use client";

import { useId, useSyncExternalStore } from "react";
import { answer, getSnapshot, subscribe, type Confirmation } from "../store";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

const getServerSnapshot = () => null;

// Defined outside, so that it runs when the element appears and not on every render.
function open(dialog: HTMLDialogElement | null) {
  if (!dialog || dialog.open) return;
  dialog.showModal();
  // Refusal takes the focus, so that pressing Enter repeatedly does not agree.
  dialog.querySelector<HTMLButtonElement>("button[value=no]")?.focus();
}

function Question({ id, title, body, yesLabel, noLabel, tone = "normal" }: Confirmation) {
  const titleId = useId();
  const bodyId = useId();

  return (
    <dialog
      ref={open}
      role="alertdialog"
      aria-labelledby={titleId}
      aria-describedby={body === undefined ? undefined : bodyId}
      className={styles.dialog}
      // Closing through the dialog, rather than removing it, gives the focus back to where it was.
      onClose={(event) => answer(id, event.currentTarget.returnValue === "yes")}
      onClick={(event) => {
        // The card covers the dialog, so only the backdrop has the dialog itself as the target.
        if (event.target === event.currentTarget) event.currentTarget.close();
      }}
    >
      <div className={`${styles.card} frame gold`}>
        <form method="dialog" className={`${styles.content} linen`}>
          <h2 id={titleId} className={`${styles.title} brush ${tone === "danger" ? "coral" : "blue"}`}>
            {title}
          </h2>
          {body !== undefined && (
            <p id={bodyId} className={styles.body}>
              {body}
            </p>
          )}
          <div className={styles.actions}>
            {noLabel !== null && (
              <button value="no" className={styles.no}>
                {noLabel ?? i18n("common.confirm.no", "ja")}
              </button>
            )}
            <button value="yes" className={`${styles.yes} cta`}>
              {yesLabel ?? i18n("common.confirm.yes", "ja")}
            </button>
          </div>
        </form>
      </div>
    </dialog>
  );
}

export function ConfirmDialog() {
  const confirmation = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
  return confirmation && <Question key={confirmation.id} {...confirmation} />;
}
