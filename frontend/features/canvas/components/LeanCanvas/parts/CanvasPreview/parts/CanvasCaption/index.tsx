import { ja as canvasText } from "@/features/canvas/i18n/ja";
import { isBlank } from "@/features/canvas/models/canvas";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  title: string;
  updatedAt: string;
};

export function CanvasCaption({ title, updatedAt }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.cardTitle}>{isBlank(title) ? canvasText.untitled : title}</p>
      <p className={styles.cardMeta}>
        {t.draftDate(updatedAt)}
        <br />
        {t.kind}
      </p>
    </div>
  );
}
