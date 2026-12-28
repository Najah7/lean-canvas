import Link from "next/link";
import { CanvasItemMenu, type ItemActions } from "@/features/canvas/components/CanvasItemMenu";
import { CanvasThumbnail } from "@/features/canvas/components/CanvasThumbnail";
import { RenameInput } from "@/features/canvas/components/RenameInput";
import type { ListItem } from "@/features/canvas/models/canvasList";
import styles from "./index.module.css";

type Props = {
  sections: readonly { heading: string | null; items: readonly ListItem[] }[];
  renamingId: string | null;
  untitled: string;
  actions: ItemActions;
};

export function CanvasRows({ sections, renamingId, untitled, actions }: Props) {
  return sections.map(({ heading, items }) => (
    <div key={heading ?? ""}>
      {heading && <h2 className={styles.heading}>{heading}</h2>}
      <ul className={styles.list}>
        {items.map((item) => {
          const { canvas, name, href, author, date } = item;
          const thumbnail = (
            <span className={styles.thumbnail}>
              <CanvasThumbnail frame={canvas.frame} blocks={canvas.blocks} size="row" />
            </span>
          );
          return (
            <li key={canvas.id} className={styles.row}>
              {canvas.id === renamingId ? (
                // An input cannot be inside a link.
                <div className={styles.main}>
                  {thumbnail}
                  <RenameInput
                    title={canvas.title}
                    placeholder={untitled}
                    onEnd={(title, byKeyboard) => actions.onRenameEnd(canvas.id, title, byKeyboard)}
                  />
                </div>
              ) : (
                <Link className={styles.main} href={href}>
                  {thumbnail}
                  <span className={styles.title}>{name}</span>
                </Link>
              )}
              <span className={styles.author}>{author}</span>
              <span className={styles.date}>{date}</span>
              <CanvasItemMenu item={item} actions={actions} />
            </li>
          );
        })}
      </ul>
    </div>
  ));
}
