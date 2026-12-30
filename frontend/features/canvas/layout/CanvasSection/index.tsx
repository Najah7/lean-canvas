import type { ReactNode } from "react";
import type { DateGroup, ListView } from "@/features/canvas/models/canvasList";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  view: ListView;
  /** Null when the canvases are not split by date. */
  group: DateGroup | null;
  children: ReactNode;
};

export function CanvasSection({ view, group, children }: Props) {
  if (view === "picture") return <div className={styles.cards}>{children}</div>;

  return (
    <div>
      {group && <h2 className={styles.heading}>{i18n("canvas.list.groups", "ja")[group]}</h2>}
      <ul className={styles.list}>{children}</ul>
    </div>
  );
}
