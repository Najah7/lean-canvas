"use client";

import Link from "next/link";
import { useLayoutEffect, useRef, useState } from "react";
import { CanvasItemMenu } from "@/features/canvas/components/CanvasItemMenu";
import { CanvasThumbnail } from "@/features/canvas/components/CanvasThumbnail";
import { KindLabel } from "@/features/canvas/components/KindLabel";
import { RenameInput } from "@/features/canvas/components/RenameInput";
import type { ListedCanvas } from "@/features/canvas/models/canvasList";
import styles from "./index.module.css";

type Store = {
  rename: (canvas: ListedCanvas, title: string) => Promise<void>;
  remove: (canvas: ListedCanvas) => Promise<void>;
  dismissUndo: () => void;
};

type Props = {
  canvas: ListedCanvas;
  untitled: string;
  href: string;
  date: string;
  store?: Store;
};

export function CanvasCard({ canvas, untitled, href, date, store }: Props) {
  const [renaming, setRenaming] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  const name = canvas.displayName;

  // Hidden pages stay mounted, so renaming is dropped rather than resumed on return.
  useLayoutEffect(() => () => setRenaming(false), []);

  const focusMenu = () => rootRef.current?.querySelector<HTMLElement>("[data-menu-key]")?.focus();

  async function commitRename(title: string, byKeyboard: boolean) {
    setRenaming(false);
    await store?.rename(canvas, title);
    if (byKeyboard) focusMenu();
  }

  function cancelRename() {
    setRenaming(false);
    focusMenu();
  }

  return (
    <article ref={rootRef} className={styles.card}>
      <Link className={styles.picture} href={href} aria-label={name}>
        <CanvasThumbnail kind={canvas.kind} frame={canvas.frame} blocks={canvas.blocks} size="card" />
      </Link>
      <div className={styles.caption}>
        <div className={styles.text}>
          {renaming ? (
            <RenameInput title={canvas.title} placeholder={untitled} onCommit={commitRename} onCancel={cancelRename} />
          ) : (
            <h2 className={styles.title}>{name}</h2>
          )}
          <p className={styles.date}>
            <KindLabel kind={canvas.kind} /> {date}
          </p>
        </div>
        {store && (
          <CanvasItemMenu
            id={canvas.id}
            name={name}
            href={href}
            onOpen={store.dismissUndo}
            onRenameStart={() => setRenaming(true)}
            onDelete={() => store.remove(canvas)}
          />
        )}
      </div>
    </article>
  );
}
