import type { ReactNode, Ref } from "react";
import type { CanvasContent, Frame } from "@/features/canvas/models/canvas";
import { BlockGrid } from "@/shared/components";
import type { BlockDefinition, BlockKey, CanvasKind } from "@/shared/models/block";
import styles from "./index.module.css";

type Props = {
  kind: CanvasKind;
  frame: Frame;
  title: ReactNode;
  /** What is written in a block or sub field, or null when it has nothing to show. */
  text: (key: keyof CanvasContent["blocks"]) => ReactNode;
  /** Shown in a block that has no text. */
  placeholder?: (block: BlockDefinition) => ReactNode;
  /** The block to highlight. */
  activeKey?: BlockKey | null;
  ref?: Ref<HTMLDivElement>;
};

export function SheetLayout({ kind, frame, title, text, placeholder, activeKey, ref }: Props) {
  return (
    <div ref={ref} className={`${styles.frame} frame ${frame}`}>
      <div className={`${styles.paper} linen`}>
        <h2 className={styles.title}>{title}</h2>
        <BlockGrid kind={kind} className={styles.grid}>
          {(block) => {
            const { key, color, name, sub } = block;
            const body = text(key);
            const subBody = sub && text(sub.key);
            return (
              <div
                className={`${styles.block} ${key === activeKey ? styles.active : ""}`}
                data-active={key === activeKey || undefined}
              >
                <h3 className={`${styles.name} brush ${color}`}>{name}</h3>
                {body !== null ? <div className={styles.text}>{body}</div> : placeholder?.(block)}
                {sub && subBody !== null && (
                  <div className={styles.sub}>
                    <p className={styles.subLabel}>{sub.label}</p>
                    <div className={styles.subText}>{subBody}</div>
                  </div>
                )}
              </div>
            );
          }}
        </BlockGrid>
      </div>
    </div>
  );
}
