import { countEmptyBlocks, type CanvasContent, type Frame } from "@/features/canvas/models/canvas";
import type { SaveControl } from "@/features/canvas/models/save";
import type { BlockKey } from "@/shared/models/block";
import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { CanvasCaption, FramePicker, Toolbar } from "./parts";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Store = {
  setFrame: (frame: Frame) => void;
};

type Props = {
  canvas: CanvasContent & { updatedAt: string };
  ready: boolean;
  activeKey: BlockKey | null;
  store?: Store;
  save?: SaveControl;
};

export function CanvasPreview({ canvas, ready, activeKey, store, save }: Props) {
  return (
    <>
      <Toolbar progress={ready ? i18n("ja", "progress")(countEmptyBlocks(canvas)) : ""} save={save} />
      <CanvasSheet canvas={canvas} activeKey={activeKey} />
      <div className={styles.footerRow}>
        <CanvasCaption title={canvas.title} updatedAt={canvas.updatedAt} />
        <FramePicker
          value={canvas.frame}
          onChange={(frame) => store?.setFrame(frame)}
        />
      </div>
    </>
  );
}
