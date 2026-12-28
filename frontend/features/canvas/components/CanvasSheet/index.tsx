import { i18n } from "@/features/canvas/i18n";
import type { BlockKey } from "@/shared/models/block";
import { displayTitle, isBlank, type CanvasContent } from "@/features/canvas/models/canvas";
import { BlockGrid } from "@/shared/components";
import type { Ref } from "react";
import styles from "./index.module.css";

type Props = {
  canvas: CanvasContent;
  activeKey: BlockKey | null;
  ref?: Ref<HTMLDivElement>;
};

export function CanvasSheet({ canvas, activeKey, ref }: Props) {
  return (
    <div ref={ref} className={`${styles.frame} frame ${canvas.frame}`}>
      <div className={`${styles.paper} linen`}>
        <h2 className={styles.title}>{displayTitle(canvas.title, i18n("ja", "untitled"))}</h2>
        <BlockGrid className={styles.grid}>
          {({ key, color, name, prompt, sub }) => (
            <div
              className={`${styles.block} ${key === activeKey ? styles.active : ""}`}
              data-active={key === activeKey || undefined}
            >
              <h3 className={`${styles.name} brush ${color}`}>{name}</h3>
              {isBlank(canvas.blocks[key]) ? (
                <p className={styles.prompt} data-export-omit>
                  {prompt}
                </p>
              ) : (
                <p className={styles.text}>{canvas.blocks[key]}</p>
              )}
              {sub && !isBlank(canvas.blocks[sub.key]) && (
                <div className={styles.sub}>
                  <p className={styles.subLabel}>{sub.label}</p>
                  <p className={styles.subText}>{canvas.blocks[sub.key]}</p>
                </div>
              )}
            </div>
          )}
        </BlockGrid>
      </div>
    </div>
  );
}
