import { useState } from "react";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Store = {
  share: () => Promise<void>;
  unshare: () => Promise<void>;
};

type Props = {
  id: string;
  canvasId: string;
  /** Left out while the canvas is not shared. */
  shareToken?: string;
  store: Store;
};

export function SharePopover({ id, canvasId, shareToken, store }: Props) {
  const [pending, setPending] = useState(false);
  const [copy, setCopy] = useState<"idle" | "copied" | "copyFailed">("idle");
  const url = shareToken
    ? `${window.location.origin}/canvases/${encodeURIComponent(canvasId)}?token=${encodeURIComponent(shareToken)}`
    : null;

  async function run(change: () => Promise<void>) {
    if (pending) return;
    setPending(true);
    setCopy("idle");
    await change();
    setPending(false);
  }

  async function copyUrl(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopy("copied");
    } catch {
      setCopy("copyFailed");
    }
  }

  return (
    <div
      id={id}
      popover="auto"
      role="dialog"
      aria-labelledby={`${id}-heading`}
      className={styles.popover}
      onToggle={() => setCopy("idle")}
    >
      <h2 id={`${id}-heading`} className={styles.heading}>
        {i18n("canvas.sharePopover.heading", "ja")}
      </h2>
      <p className={styles.lead}>{i18n(url ? "canvas.sharePopover.shared" : "canvas.sharePopover.notShared", "ja")}</p>
      {url ? (
        <>
          <div className={styles.row}>
            <input
              className={styles.url}
              value={url}
              readOnly
              aria-label={i18n("canvas.sharePopover.urlLabel", "ja")}
              onFocus={(event) => event.currentTarget.select()}
            />
            <button type="button" className={styles.primary} autoFocus onClick={() => void copyUrl(url)}>
              {i18n("canvas.sharePopover.copy", "ja")}
            </button>
          </div>
          <p aria-live="polite" className={styles.status}>
            {copy === "idle" ? "" : i18n(`canvas.sharePopover.${copy}`, "ja")}
          </p>
          <button
            type="button"
            className={styles.stop}
            aria-disabled={pending}
            onClick={() => void run(() => store.unshare())}
          >
            {i18n("canvas.sharePopover.stop", "ja")}
          </button>
        </>
      ) : (
        <button
          type="button"
          className={styles.primary}
          aria-disabled={pending}
          onClick={() => void run(() => store.share())}
        >
          {i18n(pending ? "canvas.sharePopover.issuing" : "canvas.sharePopover.issue", "ja")}
        </button>
      )}
      <button type="button" className={styles.close} popoverTarget={id} popoverTargetAction="hide">
        {i18n("common.close", "ja")}
      </button>
    </div>
  );
}
