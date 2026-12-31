"use client";

import { useState } from "react";
import type { BlockKey, SubFieldKey } from "@/shared/models/block";
import { emptyContent, type Frame, type LeanCanvas as Canvas } from "@/features/canvas/models/canvas";
import { Footer, Header } from "@/shared/components";
import { i18n } from "@/i18n";
import { CanvasForm, CanvasLayout, CanvasPreview } from "./parts";
import type { SaveStatus } from "@/features/canvas/models/save";
import styles from "./index.module.css";

// The date depends on the device and would not match the server, so leave it empty.
const PLACEHOLDER = { ...emptyContent(), updatedAt: "" };

const LINKS = [{ href: "/canvases", text: i18n("canvas.toList", "ja") }];

type Store = {
  setTitle: (title: string) => void;
  setBlock: (key: BlockKey | SubFieldKey, value: string) => void;
  setFrame: (frame: Frame) => void;
  save: () => Promise<void>;
  openHistory: () => Promise<void>;
  share: () => Promise<void>;
  unshare: () => Promise<void>;
};

type Props = {
  canvas: Canvas | null;
  /** Left out while there is no canvas to change. */
  store?: Store;
  saveStatus?: SaveStatus;
};

export function LeanCanvas({ canvas, store, saveStatus }: Props) {
  const [activeKey, setActiveKey] = useState<BlockKey | null>(null);
  const shown = canvas ?? PLACEHOLDER;
  const ready = canvas !== null;

  return (
    <div className={styles.page}>
      <Header homeHref="/canvases" links={LINKS} />
      <CanvasLayout
        form={<CanvasForm canvas={shown} ready={ready} store={store} onActiveChange={setActiveKey} />}
        viewer={
          <CanvasPreview canvas={shown} ready={ready} activeKey={activeKey} store={store} saveStatus={saveStatus} />
        }
      />
      <Footer />
    </div>
  );
}
