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

export function CanvasRow({ canvas, untitled, href, date, store }: Props) {
  const [renaming, setRenaming] = useState(false);
  const rootRef = useRef<HTMLLIElement>(null);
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

  const thumbnail = (
    <span className={styles.thumbnail}>
      <CanvasThumbnail kind={canvas.kind} frame={canvas.frame} blocks={canvas.blocks} size="row" />
    </span>
  );

  return (
    <li ref={rootRef} className={styles.row}>
      {renaming ? (
        // An input cannot be inside a link.
        <div className={styles.main}>
          {thumbnail}
          <RenameInput title={canvas.title} placeholder={untitled} onCommit={commitRename} onCancel={cancelRename} />
        </div>
      ) : (
        <Link className={styles.main} href={href}>
          {thumbnail}
          <span className={styles.title}>{name}</span>
        </Link>
      )}
      <KindLabel kind={canvas.kind} />
      <span className={styles.date}>{date}</span>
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
    </li>
  );
}
