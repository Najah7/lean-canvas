import { isBlank, type Frame } from "@/features/canvas/models/canvas";
import { BLOCKS } from "@/shared/data/blocks";
import type { BlockKey } from "@/shared/models/block";
import styles from "./index.module.css";

type Props = {
  frame: Frame;
  blocks?: Record<BlockKey, string>;
  size: "template" | "card" | "row";
};

export function CanvasThumbnail({ frame, blocks, size }: Props) {
  return (
    <span className={`${styles.frame} ${styles[size]} frame ${frame}`} aria-hidden="true">
      <span className={`${styles.paper} linen`}>
        {BLOCKS.map(({ key, color, gridArea }) => (
          <span key={key} className={styles.cell} style={{ gridArea }}>
            {blocks && !isBlank(blocks[key]) && (
              <>
                <span className={`${styles.dab} brush ${color}`} />
                <span className={styles.line} />
                <span className={`${styles.line} ${styles.short}`} />
              </>
            )}
          </span>
        ))}
      </span>
    </span>
  );
}
