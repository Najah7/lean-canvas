import { useState, type ReactNode } from "react";
import { ViewTabs } from "./parts";
import { ja as t } from "./i18n/ja";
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
        <section className={styles.stage} aria-label={t.previewLabel}>
          {viewer}
        </section>
      </main>
    </div>
  );
}
