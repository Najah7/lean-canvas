import Link from "next/link";
import { Footer, Header } from "@/shared/components";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

export function CanvasNotFound() {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <h1 className={styles.heading}>{t.heading}</h1>
        <p className={styles.lead}>{t.lead}</p>
        <Link href="/canvases" className={styles.link}>
          {t.toList}
        </Link>
      </main>
      <Footer />
    </div>
  );
}
