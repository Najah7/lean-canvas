import { Menu, type MenuItem } from "@/shared/components/Menu";
import type { ListItem } from "@/features/canvas/models/canvasList";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

export type ItemActions = {
  onMenuOpen: () => void;
  onRename: (id: string) => void;
  /** A null title means the rename was cancelled. */
  onRenameEnd: (id: string, title: string | null, byKeyboard: boolean) => void;
  onShare: () => void;
  onDelete: (id: string) => void;
};

type Props = {
  item: ListItem;
  actions: ItemActions;
};

export function CanvasItemMenu({ item: { canvas, name, href }, actions }: Props) {
  const items: MenuItem[] = [{ label: t.open, href }];
  if (canvas.owner.isMe) {
    items.push(
      { label: t.rename, onSelect: () => actions.onRename(canvas.id) },
      { label: t.share, onSelect: actions.onShare },
      { label: t.delete, onSelect: () => actions.onDelete(canvas.id), danger: true },
    );
  }

  return (
    <Menu
      label={t.label(name)}
      items={items}
      triggerClassName={styles.trigger}
      triggerKey={canvas.id}
      onOpen={actions.onMenuOpen}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="5" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="12" cy="19" r="2" />
      </svg>
    </Menu>
  );
}
