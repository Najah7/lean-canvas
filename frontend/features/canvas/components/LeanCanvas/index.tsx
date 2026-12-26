"use client";

import { useState, useSyncExternalStore } from "react";
import type { BlockKey } from "@/shared/models/block";
import { emptyCanvas } from "@/features/canvas/models/canvas";
import { Footer, Header } from "@/shared/components";
import { CanvasForm, CanvasLayout, CanvasPreview } from "./parts";
import { createDraftStore } from "./store";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

// The date depends on the device and would not match the server, so leave it empty.
const PLACEHOLDER = emptyCanvas("");
const getServerSnapshot = () => null;

export function LeanCanvas() {
  const [store] = useState(() => createDraftStore());
  const draft = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
  const canvas = draft ?? PLACEHOLDER;
  const ready = draft !== null;
  const [activeKey, setActiveKey] = useState<BlockKey | null>(null);

  return (
    <div className={styles.page}>
      <Header links={[{ href: "/", text: t.backHome }]} />
      <CanvasLayout
        form={<CanvasForm canvas={canvas} ready={ready} onChange={store.update} onActiveChange={setActiveKey} />}
        viewer={<CanvasPreview canvas={canvas} ready={ready} activeKey={activeKey} onChange={store.update} />}
      />
      <Footer />
    </div>
  );
}
