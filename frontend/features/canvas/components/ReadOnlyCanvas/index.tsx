"use client";

import Link from "next/link";
import { useRef } from "react";
import { CanvasCaption } from "@/features/canvas/components/CanvasCaption";
import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { ExportButtons } from "@/features/canvas/components/ExportButtons";
import { Footer, Header } from "@/shared/components";
import { i18n } from "@/i18n";
import { useSharedCanvas } from "./api/useSharedCanvas";
import styles from "./index.module.css";

const LINKS = [{ href: "/canvases/new?kind=lean", text: i18n("canvas.viewer.create", "ja") }];

type Props = {
  canvasId: string;
  token: string;
};

export function ReadOnlyCanvas({ canvasId, token }: Props) {
  const { canvas, failure, reload } = useSharedCanvas(canvasId, token);
  const sheetRef = useRef<HTMLDivElement>(null);

  return (
    <div className={styles.page}>
      <Header links={LINKS} />
      <main className={styles.main}>
        {canvas && (
          <>
            <div className={styles.bar}>
              <p className={styles.badge}>{i18n("canvas.viewer.readOnly", "ja")}</p>
              <ExportButtons title={canvas.title} sheet={sheetRef} />
            </div>
            <CanvasSheet ref={sheetRef} canvas={canvas} activeKey={null} />
            <div className={styles.caption}>
              <CanvasCaption kind={canvas.kind} title={canvas.title} updatedAt={canvas.updatedAt} />
            </div>
          </>
        )}
        {failure === "missing" && (
          <div className={styles.message}>
            <h1 className={styles.heading}>{i18n("canvas.viewer.missingHeading", "ja")}</h1>
            <p>{i18n("canvas.viewer.missingLead", "ja")}</p>
            <Link href="/">{i18n("canvas.viewer.home", "ja")}</Link>
          </div>
        )}
        {failure === "requestFailed" && (
          <div className={styles.message}>
            <p role="alert">{i18n("canvas.loadFailed", "ja")}</p>
            <button type="button" className={styles.retry} onClick={reload}>
              {i18n("canvas.viewer.retry", "ja")}
            </button>
          </div>
        )}
        {!canvas && !failure && <p className={styles.message}>{i18n("canvas.viewer.loading", "ja")}</p>}
      </main>
      <Footer />
    </div>
  );
}
