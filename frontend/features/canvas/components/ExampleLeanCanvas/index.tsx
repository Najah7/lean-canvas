import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { Footer, Header } from "@/shared/components";
import { exampleCanvas } from "./data";
import { i18n } from "./i18n";
import styles from "./index.module.css";

const LINKS = [
  { href: "/", text: i18n("ja", "backHome") },
  { href: "/canvases", text: i18n("ja", "toList") },
];

export function ExampleLeanCanvas() {
  return (
    <div className={styles.page}>
      <Header links={LINKS} />
      <main className={styles.main}>
        <h1 className={styles.heading}>{i18n("ja", "heading")}</h1>
        <CanvasSheet canvas={exampleCanvas} activeKey={null} />
      </main>
      <Footer />
    </div>
  );
}
