import { countEmptyBlocks, type CanvasContent, type Frame } from "@/features/canvas/models/canvas";
import { useRef } from "react";
import type { SaveStatus } from "@/features/canvas/models/save";
import type { BlockKey } from "@/shared/models/block";
import { CanvasCaption } from "@/features/canvas/components/CanvasCaption";
import { CanvasSheet } from "@/features/canvas/components/CanvasSheet";
import { FramePicker, Toolbar } from "./parts";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Store = {
  setFrame: (frame: Frame) => void;
  save: () => Promise<void>;
  openHistory: () => Promise<void>;
  share: () => Promise<void>;
  unshare: () => Promise<void>;
};

type Props = {
  canvas: CanvasContent & { updatedAt: string; id?: string; shareToken?: string };
  ready: boolean;
  activeKey: BlockKey | null;
  store?: Store;
  saveStatus?: SaveStatus;
};

export function CanvasPreview({ canvas, ready, activeKey, store, saveStatus }: Props) {
  const sheetRef = useRef<HTMLDivElement>(null);

  return (
    <>
      <Toolbar
        progress={ready ? i18n("canvas.preview.progress", "ja")(countEmptyBlocks(canvas)) : ""}
        saveStatus={saveStatus}
        title={canvas.title}
        sheet={ready ? sheetRef : undefined}
        canvasId={canvas.id}
        shareToken={canvas.shareToken}
        store={store}
      />
      <CanvasSheet ref={sheetRef} canvas={canvas} activeKey={activeKey} />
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
