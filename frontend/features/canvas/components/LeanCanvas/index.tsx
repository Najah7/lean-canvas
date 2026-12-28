"use client";

import { useState } from "react";
import type { BlockKey } from "@/shared/models/block";
import { emptyContent, type CanvasChange, type LeanCanvas as Canvas } from "@/features/canvas/models/canvas";
import { Footer, Header } from "@/shared/components";
import { CanvasForm, CanvasLayout, CanvasPreview } from "./parts";
import { i18n } from "./i18n";
import styles from "./index.module.css";

// The date depends on the device and would not match the server, so leave it empty.
const PLACEHOLDER = { ...emptyContent(), updatedAt: "" };

const LINKS = [
  { href: "/", text: i18n("ja", "backHome") },
  { href: "/canvases", text: i18n("ja", "toList") },
];

type Props = {
  canvas: Canvas | null;
  onChange: (change: CanvasChange) => void;
};

export function LeanCanvas({ canvas, onChange }: Props) {
  const [activeKey, setActiveKey] = useState<BlockKey | null>(null);
  const shown = canvas ?? PLACEHOLDER;
  const ready = canvas !== null;

  return (
    <div className={styles.page}>
      <Header links={LINKS} />
      <CanvasLayout
        form={<CanvasForm canvas={shown} ready={ready} onChange={onChange} onActiveChange={setActiveKey} />}
        viewer={<CanvasPreview canvas={shown} ready={ready} activeKey={activeKey} onChange={onChange} />}
      />
      <Footer />
    </div>
  );
}
