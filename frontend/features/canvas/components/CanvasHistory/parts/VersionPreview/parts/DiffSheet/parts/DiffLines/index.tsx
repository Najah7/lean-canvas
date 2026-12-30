import { i18n } from "@/i18n";
import type { DiffLine } from "@/features/canvas/models/lineDiff";
import styles from "./index.module.css";

const TAGS = { same: "span", added: "ins", removed: "del" } as const;

export function DiffLines({ lines }: { lines: readonly DiffLine[] }) {
  return lines.map(({ kind, text }, index) => {
    const Tag = TAGS[kind];
    return (
      <Tag key={index} className={`${styles.line} ${styles[kind]}`}>
        {kind !== "same" && <span className="visuallyHidden">{i18n(`canvas.history.${kind}`, "ja")}</span>}
        {text}
      </Tag>
    );
  });
}
