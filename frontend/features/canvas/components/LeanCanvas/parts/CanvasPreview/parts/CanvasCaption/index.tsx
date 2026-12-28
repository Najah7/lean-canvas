import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { isBlank } from "@/features/canvas/models/canvas";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  title: string;
  updatedAt: string;
};

export function CanvasCaption({ title, updatedAt }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.cardTitle}>{isBlank(title) ? canvasI18n("ja", "untitled") : title}</p>
      <p className={styles.cardMeta}>
        {i18n("ja", "draftDate")(updatedAt)}
        <br />
        {i18n("ja", "kind")}
      </p>
    </div>
  );
}
