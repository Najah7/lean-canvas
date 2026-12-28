import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { Footer, Header } from "@/shared/components";
import { exampleCanvas } from "./data";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

const LINKS = [
  { href: "/", text: t.backHome },
  { href: "/canvases", text: t.toList },
];

export function ExampleLeanCanvas() {
  return (
    <div className={styles.page}>
      <Header links={LINKS} />
      <main className={styles.main}>
        <h1 className={styles.heading}>{t.heading}</h1>
        <CanvasSheet canvas={exampleCanvas} activeKey={null} />
      </main>
      <Footer />
    </div>
  );
}
