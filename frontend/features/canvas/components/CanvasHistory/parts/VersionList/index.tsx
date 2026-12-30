import type { Version } from "@/features/canvas/models/revision";
import { date2period } from "@/features/canvas/models/datePeriod";
import { i18n } from "@/i18n";
import { VersionListItem } from "./parts";
import styles from "./index.module.css";

type Store = {
  select: (key: string) => void;
  toggleExpanded: (key: string) => void;
  showMore: () => void;
  copy: (content: Version["content"]) => Promise<void>;
};

type State = {
  expanded: readonly string[];
  /** How many of the versions are listed. */
  shown: number;
};

type Props = {
  /** Newest first. */
  versions: readonly Version[];
  selected: string;
  state: State;
  now: Date;
  store: Store;
};

export function VersionList({ versions, selected, state, now, store }: Props) {
  const groups: { label: string; items: Version[] }[] = [];
  for (const version of versions.slice(0, state.shown)) {
    const at = new Date(version.at);
    const label = i18n("canvas.history.groupLabel", "ja")(at, date2period(at, now));
    if (groups.at(-1)?.label !== label) groups.push({ label, items: [] });
    groups.at(-1)!.items.push(version);
  }

  return (
    <div className={styles.roll} tabIndex={0} role="group" aria-label={i18n("canvas.history.listLabel", "ja")}>
      {groups.map(({ label, items }) => (
        <div key={label}>
          <h3 className={styles.heading}>{label}</h3>
          <ul className={styles.list}>
            {items.map((version) => (
              <VersionListItem
                key={version.key}
                version={version}
                now={now}
                selected={version.key === selected}
                expanded={state.expanded.includes(version.key)}
                store={store}
              />
            ))}
          </ul>
        </div>
      ))}
      {versions.length > state.shown && (
        <button type="button" className={styles.more} onClick={store.showMore}>
          {i18n("canvas.history.more", "ja")}
        </button>
      )}
    </div>
  );
}
