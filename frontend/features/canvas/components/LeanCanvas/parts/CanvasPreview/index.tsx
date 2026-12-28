import { countEmptyBlocks, type CanvasChange, type CanvasContent } from "@/features/canvas/models/canvas";
import type { SaveControl } from "@/features/canvas/models/save";
import type { BlockKey } from "@/shared/models/block";
import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { CanvasCaption, FramePicker, Toolbar } from "./parts";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  canvas: CanvasContent & { updatedAt: string };
  ready: boolean;
  activeKey: BlockKey | null;
  onChange: (change: CanvasChange) => void;
  save?: SaveControl;
};

export function CanvasPreview({ canvas, ready, activeKey, onChange, save }: Props) {
  return (
    <>
      <Toolbar progress={ready ? i18n("ja", "progress")(countEmptyBlocks(canvas)) : ""} save={save} />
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
