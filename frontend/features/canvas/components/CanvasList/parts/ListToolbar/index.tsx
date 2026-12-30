import { useId } from "react";
import { ViewToggle } from "@/features/canvas/components/ViewToggle";
import type { ListView, SortKey } from "@/features/canvas/models/canvasList";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  view: ListView;
  onViewChange: (view: ListView) => void;
};

const SORTS: readonly SortKey[] = ["opened", "name"];

export function ListToolbar({ sort, onSortChange, view, onViewChange }: Props) {
  const sortId = useId();

  return (
    <div className={styles.toolbar}>
      <label htmlFor={sortId} className="visuallyHidden">
        {i18n("canvas.list.sortLabel", "ja")}
      </label>
      <select
        id={sortId}
        className={styles.select}
        value={sort}
        onChange={(event) => onSortChange(event.target.value as SortKey)}
      >
        {SORTS.map((value) => (
          <option key={value} value={value}>
            {i18n("canvas.list.sorts", "ja")[value]}
          </option>
        ))}
      </select>
      <ViewToggle view={view} onViewChange={onViewChange} />
    </div>
  );
}
