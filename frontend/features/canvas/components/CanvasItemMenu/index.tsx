import { Menu, type MenuItem } from "@/shared/components/Menu";
import { toast } from "@/shared/notification/toast";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  id: string;
  name: string;
  href: string;
  onOpen: () => void;
  onRenameStart: () => void;
  onDelete: () => void;
};

export function CanvasItemMenu({ id, name, href, onOpen, onRenameStart, onDelete }: Props) {
  const items: MenuItem[] = [
    { label: i18n("canvas.itemMenu.open", "ja"), href },
    { label: i18n("canvas.itemMenu.rename", "ja"), onSelect: onRenameStart },
    { label: i18n("canvas.share", "ja"), onSelect: () => toast.info(i18n("common.preparing", "ja")) },
    { label: i18n("canvas.itemMenu.delete", "ja"), onSelect: onDelete, danger: true },
  ];

  return (
    <Menu
      label={i18n("canvas.itemMenu.label", "ja")(name)}
      items={items}
      triggerClassName={styles.trigger}
      triggerKey={id}
      onOpen={onOpen}
    >
      <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <circle cx="12" cy="5" r="2" />
        <circle cx="12" cy="12" r="2" />
        <circle cx="12" cy="19" r="2" />
      </svg>
    </Menu>
  );
}
