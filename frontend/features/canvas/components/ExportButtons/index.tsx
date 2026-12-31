"use client";

import { useState, type RefObject } from "react";
import { i18n } from "@/i18n";
import { title2displayTitle } from "@/features/canvas/models/canvas";
import { toast } from "@/shared/notification/toast";
import { downloadPdf } from "./export/downloadPdf";
import { downloadPng } from "./export/downloadPng";
import { title2fileName } from "./export/title2fileName";
import { sheet2image } from "./export/sheet2image";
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
      const image = await sheet2image(element);
      const download = extension === "png" ? downloadPng : downloadPdf;
      await download(image, title2fileName(title2displayTitle(title, i18n("canvas.untitled", "ja")), extension));
    } catch (error) {
      console.error(error);
      toast.error(i18n("canvas.export.exportFailed", "ja"));
    } finally {
      setExporting(false);
    }
  }

  return (
    <div className={styles.buttons}>
      <button
        type="button"
        className={styles.button}
        onClick={() => void exportAs("png")}
        disabled={!sheet}
        aria-disabled={exporting}
      >
        {i18n("canvas.export.png", "ja")}
      </button>
      <button
        type="button"
        className={styles.button}
        onClick={() => void exportAs("pdf")}
        disabled={!sheet}
        aria-disabled={exporting}
      >
        {i18n("canvas.export.pdf", "ja")}
      </button>
      <p aria-live="polite" className={styles.status}>
        {exporting && <span>{i18n("canvas.export.exporting", "ja")}</span>}
      </p>
    </div>
  );
}
