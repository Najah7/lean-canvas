import Link from "next/link";
import { CanvasItemMenu, type ItemActions } from "@/features/canvas/components/CanvasItemMenu";
import { CanvasThumbnail } from "@/features/canvas/components/CanvasThumbnail";
import { RenameInput } from "@/features/canvas/components/RenameInput";
import type { ListItem } from "@/features/canvas/models/canvasList";
import styles from "./index.module.css";

type Props = {
  items: readonly ListItem[];
  renamingId: string | null;
  untitled: string;
  actions: ItemActions;
};

export function CanvasCards({ items, renamingId, untitled, actions }: Props) {
  return (
    <div className={styles.cards}>
      {items.map((item) => {
        const { canvas, name, href, date } = item;
        return (
          <article key={canvas.id} className={styles.card}>
            <Link className={styles.picture} href={href} aria-label={name}>
              <CanvasThumbnail frame={canvas.frame} blocks={canvas.blocks} size="card" />
            </Link>
            <div className={styles.caption}>
              <div className={styles.text}>
                {canvas.id === renamingId ? (
                  <RenameInput
                    title={canvas.title}
                    placeholder={untitled}
                    onEnd={(title, byKeyboard) => actions.onRenameEnd(canvas.id, title, byKeyboard)}
                  />
                ) : (
                  <h2 className={styles.title}>{name}</h2>
                )}
                <p className={styles.date}>{date}</p>
              </div>
              <CanvasItemMenu item={item} actions={actions} />
            </div>
          </article>
        );
      })}
    </div>
  );
}
