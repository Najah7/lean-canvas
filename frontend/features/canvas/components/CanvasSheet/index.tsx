import type { Ref } from "react";
import { SheetLayout } from "@/features/canvas/layout/SheetLayout";
import { title2displayTitle, isBlank, type CanvasContent } from "@/features/canvas/models/canvas";
import type { BlockKey } from "@/shared/models/block";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  canvas: CanvasContent;
  activeKey: BlockKey | null;
  ref?: Ref<HTMLDivElement>;
};

export function CanvasSheet({ canvas, activeKey, ref }: Props) {
  return (
    <SheetLayout
      ref={ref}
      kind={canvas.kind}
      frame={canvas.frame}
      title={title2displayTitle(canvas.title, i18n("canvas.untitled", "ja"))}
      activeKey={activeKey}
      text={(key) => (isBlank(canvas.blocks[key]) ? null : canvas.blocks[key])}
      placeholder={({ prompt }) => (
        <p className={styles.prompt} data-export-omit>
          {prompt}
        </p>
      )}
    />
  );
}
