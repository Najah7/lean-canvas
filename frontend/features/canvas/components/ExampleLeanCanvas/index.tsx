import Link from "next/link";
import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { Footer, Header } from "@/shared/components";
import { i18n } from "@/i18n";
import { exampleCanvas } from "./data";
import styles from "./index.module.css";

const LINKS = [
  { href: "/", text: i18n("canvas.example.backHome", "ja") },
  { href: "/canvases", text: i18n("canvas.toList", "ja") },
];

export function ExampleLeanCanvas() {
  return (
    <div className={styles.page}>
      <Header links={LINKS} />
      <main className={styles.main}>
        <div className={styles.bar}>
          <h1 className={styles.heading}>{i18n("canvas.example.heading", "ja")}</h1>
          <Link href="/canvases/example/1/history" className={styles.history}>
            {i18n("canvas.history.open", "ja")}
          </Link>
        </div>
        <CanvasSheet canvas={exampleCanvas} activeKey={null} />
      </main>
      <Footer />
    </div>
  );
}
