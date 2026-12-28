"use client";

import { useEffect, useState } from "react";
import type { BlockKey } from "@/shared/models/block";
import { emptyContent, type CanvasChange, type LeanCanvas as Canvas } from "@/features/canvas/models/canvas";
import { Footer, Header } from "@/shared/components";
import { CanvasForm, CanvasLayout, CanvasPreview } from "./parts";
import type { SaveControl } from "@/features/canvas/models/save";
import { i18n } from "./i18n";
import styles from "./index.module.css";

// The date depends on the device and would not match the server, so leave it empty.
const PLACEHOLDER = { ...emptyContent(), updatedAt: "" };

const LINKS = [
  { href: "/canvases", text: i18n("ja", "toList") },
];

type Props = {
  canvas: Canvas | null;
  onChange: (change: CanvasChange) => void;
  /** Left out where nothing is saved. */
  save?: SaveControl;
};

export function LeanCanvas({ canvas, onChange, save }: Props) {
  const [activeKey, setActiveKey] = useState<BlockKey | null>(null);
  const shown = canvas ?? PLACEHOLDER;
  const ready = canvas !== null;

  const onSave = save?.onSave;

  // Keys pressed while nothing is focused reach no element of this page, only the window.
  useEffect(() => {
    if (!onSave) return;
    function saveByKey(event: KeyboardEvent) {
      if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      onSave?.();
    }
    window.addEventListener("keydown", saveByKey);
    return () => window.removeEventListener("keydown", saveByKey);
  }, [onSave]);

  return (
    <div className={styles.page}>
      <Header homeHref="/canvases" links={LINKS} />
      <CanvasLayout
        form={<CanvasForm canvas={shown} ready={ready} onChange={onChange} onActiveChange={setActiveKey} />}
        viewer={<CanvasPreview canvas={shown} ready={ready} activeKey={activeKey} onChange={onChange} save={save} />}
      />
      <Footer />
    </div>
  );
}
