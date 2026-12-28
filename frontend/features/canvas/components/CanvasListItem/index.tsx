import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { dateKind, type ListedCanvas, type ListView } from "@/features/canvas/models/canvasList";
import { i18n } from "./i18n";
import { CanvasCard, CanvasRow } from "./parts";

type Store = {
  rename: (canvas: ListedCanvas, title: string) => Promise<void>;
  remove: (canvas: ListedCanvas) => Promise<void>;
  dismissUndo: () => void;
};

type Props = {
  canvas: ListedCanvas;
  view: ListView;
  now: Date;
  href: string;
  /** Left out where the canvas cannot be changed. */
  store?: Store;
};

export function CanvasListItem({ canvas, view, now, href, store }: Props) {
  const openedAt = new Date(canvas.lastOpenedAt);
  const kind = dateKind(canvas.lastOpenedAt, now);
  const item = { canvas, href, store, untitled: canvasI18n("ja", "untitled") };

  if (view === "picture") return <CanvasCard {...item} date={i18n("ja", "cardDate")(openedAt, kind)} />;
  return <CanvasRow {...item} date={i18n("ja", "rowDate")(openedAt, kind)} />;
}
