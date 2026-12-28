"use client";

import { useState, type RefObject } from "react";
import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { displayTitle } from "@/features/canvas/models/canvas";
import { toast } from "@/shared/notification/toast";
import { downloadPdf } from "./export/downloadPdf";
import { downloadPng } from "./export/downloadPng";
import { fileName } from "./export/fileName";
import { renderSheet } from "./export/renderSheet";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  title: string;
  /** Left out while there is nothing to export. */
  sheet?: RefObject<HTMLDivElement | null>;
};

export function ExportButtons({ title, sheet }: Props) {
  const [exporting, setExporting] = useState(false);

  async function exportAs(extension: "png" | "pdf") {
    const element = sheet?.current;
    if (!element || exporting) return;
    setExporting(true);
    try {
      const image = await renderSheet(element);
      const download = extension === "png" ? downloadPng : downloadPdf;
      await download(image, fileName(displayTitle(title, canvasI18n("ja", "untitled")), extension));
    } catch (error) {
      console.error(error);
      toast.error(i18n("ja", "exportFailed"));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={styles.buttons}>
      <button type="button" className={styles.button} onClick={() => void exportAs("png")} disabled={!sheet} aria-disabled={exporting}>
        {i18n("ja", "png")}
      </button>
      <button type="button" className={styles.button} onClick={() => void exportAs("pdf")} disabled={!sheet} aria-disabled={exporting}>
        {i18n("ja", "pdf")}
      </button>
      <p aria-live="polite" className={styles.status}>
        {exporting && <span>{i18n("ja", "exporting")}</span>}
      </p>
    </div>
  );
}
