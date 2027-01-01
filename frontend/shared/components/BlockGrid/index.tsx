import type { ReactNode } from "react";
import { BLOCKS } from "@/shared/data/blocks";
import type { BlockDefinition, CanvasKind } from "@/shared/models/block";
import styles from "./index.module.css";

const LINES = ["even", "thickLeft", "thickBottom"] as const;

type Props = {
  kind: CanvasKind;
  className?: string;
  children: (block: BlockDefinition) => ReactNode;
};

/** DOM follows number order so that narrow screens stack the blocks in that order. */
export function BlockGrid({ kind, className = "", children }: Props) {
  return (
    <div className={`${styles.grid} ${className}`}>
      {BLOCKS[kind].map((block) => (
        <div
          key={block.key}
          data-block={block.key}
          className={`${styles.cell} ${styles.box} ${styles[LINES[(block.number - 1) % LINES.length]]}`}
          style={{ gridArea: block.gridArea }}
        >
          {children(block)}
        </div>
      ))}
    </div>
  );
}
