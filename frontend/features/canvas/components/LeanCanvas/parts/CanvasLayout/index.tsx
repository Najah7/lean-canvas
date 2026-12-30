import { useState, type ReactNode } from "react";
import { ViewTabs } from "./parts";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  form: ReactNode;
  viewer: ReactNode;
};

export function CanvasLayout({ form, viewer }: Props) {
  const [tab, setTab] = useState<"form" | "viewer">("form");

  return (
    <div className={tab === "form" ? styles.showWrite : styles.showView}>
      <ViewTabs value={tab} onChange={setTab} />
      <main className={styles.split}>
        <div className={styles.side}>{form}</div>
        <section className={styles.stage} aria-label={i18n("canvas.layout.previewLabel", "ja")}>
          {viewer}
        </section>
      </main>
    </div>
  );
}
