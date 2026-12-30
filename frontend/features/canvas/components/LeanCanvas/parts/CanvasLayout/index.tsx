import { useState, type ReactNode } from "react";
import { ViewTabs } from "@/features/canvas/components/ViewTabs";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

const TABS = [
  { key: "form", label: i18n("canvas.layout.write", "ja") },
  { key: "viewer", label: i18n("canvas.layout.view", "ja") },
] as const;

type Props = {
  form: ReactNode;
  viewer: ReactNode;
};

export function CanvasLayout({ form, viewer }: Props) {
  const [tab, setTab] = useState<"form" | "viewer">("form");

  return (
    <div className={tab === "form" ? styles.showWrite : styles.showView}>
      <ViewTabs tabs={TABS} value={tab} onChange={setTab} />
      <main className={styles.split}>
        <div className={styles.side}>{form}</div>
        <section className={styles.stage} aria-label={i18n("canvas.layout.previewLabel", "ja")}>
          {viewer}
        </section>
      </main>
    </div>
  );
}
