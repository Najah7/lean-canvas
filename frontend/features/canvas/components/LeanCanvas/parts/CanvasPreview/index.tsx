import { countEmptyBlocks, type CanvasChange, type CanvasContent } from "@/features/canvas/models/canvas";
import type { BlockKey } from "@/shared/models/block";
import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { CanvasCaption, FramePicker, Toolbar } from "./parts";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  canvas: CanvasContent & { updatedAt: string };
  ready: boolean;
  activeKey: BlockKey | null;
  onChange: (change: CanvasChange) => void;
};

export function CanvasPreview({ canvas, ready, activeKey, onChange }: Props) {
  return (
    <>
      <Toolbar progress={ready ? t.progress(countEmptyBlocks(canvas)) : ""} />
      <CanvasSheet canvas={canvas} activeKey={activeKey} />
      <div className={styles.footerRow}>
        <CanvasCaption title={canvas.title} updatedAt={canvas.updatedAt} />
        <FramePicker
          value={canvas.frame}
          onChange={(frame) => onChange((current) => ({ ...current, frame }))}
        />
      </div>
    </>
  );
}
