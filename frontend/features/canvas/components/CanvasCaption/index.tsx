import { i18n } from "@/i18n";
import type { CanvasKind } from "@/shared/models/block";
import { title2displayTitle } from "@/features/canvas/models/canvas";
import styles from "./index.module.css";

type Props = {
  kind: CanvasKind;
  title: string;
  updatedAt: string;
};

export function CanvasCaption({ kind, title, updatedAt }: Props) {
  return (
    <div className={styles.card}>
      <p className={styles.cardTitle}>{title2displayTitle(title, i18n("canvas.untitled", "ja"))}</p>
      <p className={styles.cardMeta}>
        {i18n("canvas.caption.draftDate", "ja")(updatedAt)}
        <br />
        {i18n(`canvas.caption.kind.${kind}`, "ja")}
      </p>
    </div>
  );
}
