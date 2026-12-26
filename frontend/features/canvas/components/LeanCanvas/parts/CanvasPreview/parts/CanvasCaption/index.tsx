import { ja as canvasText } from "@/features/canvas/i18n/ja";
import { isBlank, type LeanCanvas } from "@/features/canvas/models/canvas";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  canvas: LeanCanvas;
};

export function CanvasCaption({ canvas }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.cardTitle}>{isBlank(canvas.title) ? canvasText.untitled : canvas.title}</p>
      <p className={styles.cardMeta}>
        {t.draftDate(canvas.updatedAt)}
        <br />
        {t.kind}
      </p>
    </div>
  );
}
