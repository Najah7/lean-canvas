import Link from "next/link";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

// Defined outside, so that it runs when the element appears and not on every render.
function show(element: HTMLDivElement | null) {
  if (element && !element.matches(":popover-open")) element.showPopover();
}

export function KindPrompt() {
  return (
    // "manual", because there is nothing to go back to when it is dismissed.
    <div ref={show} popover="manual" role="dialog" aria-labelledby="kind-heading" className={styles.popover}>
      <h2 id="kind-heading" className={styles.heading}>
        {i18n("canvas.kindPrompt.heading", "ja")}
      </h2>
      <div className={styles.actions}>
        <Link href="/canvases/new?kind=lean" replace className={styles.choice}>
          {i18n("common.write.lean", "ja")}
        </Link>
        <Link href="/canvases/new?kind=business" replace className={styles.choice}>
          {i18n("common.write.business", "ja")}
        </Link>
      </div>
      <Link href="/canvases" className={styles.toList}>
        {i18n("canvas.toList", "ja")}
      </Link>
    </div>
  );
}
