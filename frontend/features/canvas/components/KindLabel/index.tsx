import { i18n } from "@/i18n";
import type { CanvasKind } from "@/shared/models/block";
import styles from "./index.module.css";

export function KindLabel({ kind }: { kind: CanvasKind }) {
  return <span className={styles.label}>{i18n(`canvas.listItem.kind.${kind}`, "ja")}</span>;
}
