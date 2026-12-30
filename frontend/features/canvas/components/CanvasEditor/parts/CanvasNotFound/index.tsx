import Link from "next/link";
import { Footer, Header } from "@/shared/components";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function CanvasNotFound() {
  return (
    <div className={styles.page}>
      <Header homeHref="/canvases" />
      <main className={styles.main}>
        <h1 className={styles.heading}>{i18n("canvas.notFound.heading", "ja")}</h1>
        <p className={styles.lead}>{i18n("canvas.notFound.lead", "ja")}</p>
        <Link href="/canvases" className={styles.link}>
          {i18n("canvas.notFound.toList", "ja")}
        </Link>
      </main>
      <Footer />
    </div>
  );
}
