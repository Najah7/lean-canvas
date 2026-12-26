import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { Footer, Header } from "@/shared/components";
import { exampleCanvas } from "./data";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

export function ExampleLeanCanvas() {
  return (
    <div className={styles.page}>
      <Header links={[{ href: "/", text: t.backHome }]} />
      <main className={styles.main}>
        <h1 className={styles.heading}>{t.heading}</h1>
        <CanvasSheet canvas={exampleCanvas} activeKey={null} />
      </main>
      <Footer />
    </div>
  );
}
