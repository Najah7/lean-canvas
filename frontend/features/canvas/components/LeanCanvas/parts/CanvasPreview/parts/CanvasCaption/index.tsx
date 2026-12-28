import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { displayTitle } from "@/features/canvas/models/canvas";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  title: string;
  updatedAt: string;
};

export function CanvasCaption({ title, updatedAt }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.cardTitle}>{displayTitle(title, canvasI18n("ja", "untitled"))}</p>
      <p className={styles.cardMeta}>
        {i18n("ja", "draftDate")(updatedAt)}
        <br />
        {i18n("ja", "kind")}
      </p>
    </div>
  );
}
