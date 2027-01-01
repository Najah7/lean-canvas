import { useId } from "react";
import { title2displayTitle } from "@/features/canvas/models/canvas";
import { changesBetween, type Version } from "@/features/canvas/models/revision";
import { Menu, type MenuItem } from "@/shared/components/Menu";
import { BLOCKS } from "@/shared/data/blocks";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Store = {
  select: (key: string) => void;
  toggleExpanded: (key: string) => void;
  copy: (content: Version["content"]) => Promise<void>;
};

type Props = {
  version: Version;
  now: Date;
  selected: boolean;
  expanded: boolean;
  store: Store;
};

export function VersionListItem({ version, now, selected, expanded, store }: Props) {
  const changesId = useId();
  const date = i18n("canvas.history.dateTime", "ja")(new Date(version.at), now);
  const changes = changesBetween(version.previous, version.content);
  const changed = BLOCKS[version.content.kind].filter(({ key }) => changes.blocks.includes(key));
  const names = [
    ...changed.map((block) => block.name),
    ...(changes.title ? [i18n("canvas.history.titleName", "ja")] : []),
    ...(changes.frame ? [i18n("canvas.history.frameName", "ja")] : []),
  ];
  const restoredFrom =
    version.restoredFrom &&
    i18n(
      "canvas.history.restoredFrom",
      "ja",
    )(i18n("canvas.history.dateTime", "ja")(new Date(version.restoredFrom.createdAt), now));
  const notes = [version.current && i18n("canvas.history.current", "ja"), restoredFrom].filter(Boolean);

  const { title, kind, frame, blocks } = version.content;
  const copy = () =>
    void store.copy({
      title: i18n("canvas.history.copyTitle", "ja")(title2displayTitle(title, i18n("canvas.untitled", "ja"))),
      kind,
      frame,
      blocks,
    });
  const items: MenuItem[] = [{ label: i18n("canvas.history.copy", "ja"), onSelect: copy }];

  return (
    <li className={`${styles.item} ${selected ? styles.selected : ""}`}>
      <div className={styles.row}>
        <button
          type="button"
          className={styles.expand}
          aria-label={i18n("canvas.history.changesLabel", "ja")(date)}
          aria-expanded={expanded}
          aria-controls={expanded ? changesId : undefined}
          onClick={() => store.toggleExpanded(version.key)}
        >
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M9 6l6 6-6 6" />
          </svg>
        </button>
        <button type="button" className={styles.pick} aria-current={selected} onClick={() => store.select(version.key)}>
          <span className={styles.name}>{date}</span>
          {notes.length > 0 && <span className={styles.sub}>{notes.join("・")}</span>}
          <span className={styles.dots} aria-hidden="true">
            {changed.map(({ key, color }) => (
              <span key={key} className={`${styles.dot} brush ${color}`} />
            ))}
          </span>
        </button>
        <Menu
          label={i18n("canvas.history.menuLabel", "ja")(date)}
          items={items}
          triggerClassName={styles.trigger}
          triggerKey={version.key}
        >
          <svg width="22" height="22" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <circle cx="12" cy="5" r="2" />
            <circle cx="12" cy="12" r="2" />
            <circle cx="12" cy="19" r="2" />
          </svg>
        </Menu>
      </div>
      {expanded && (
        <p id={changesId} className={styles.changes}>
          {names.length > 0 ? i18n("canvas.history.changed", "ja")(names) : i18n("canvas.history.unchanged", "ja")}
        </p>
      )}
    </li>
  );
}
