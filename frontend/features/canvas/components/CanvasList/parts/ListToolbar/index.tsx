import { useId } from "react";
import type { AuthorFilter, ListView, SortKey } from "@/features/canvas/models/canvasList";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  author: AuthorFilter;
  onAuthorChange: (author: AuthorFilter) => void;
  sort: SortKey;
  onSortChange: (sort: SortKey) => void;
  view: ListView;
  onViewChange: (view: ListView) => void;
};

const AUTHORS: readonly AuthorFilter[] = ["all", "me", "shared"];
const SORTS: readonly SortKey[] = ["opened", "name"];

export function ListToolbar({ author, onAuthorChange, sort, onSortChange, view, onViewChange }: Props) {
  const authorId = useId();
  const sortId = useId();
  const viewLabel = view === "picture" ? i18n("ja", "showRows") : i18n("ja", "showPictures");

  return (
    <div className={styles.toolbar}>
      <label htmlFor={authorId} className="visuallyHidden">
        {i18n("ja", "authorLabel")}
      </label>
      <select
        id={authorId}
        className={styles.select}
        value={author}
        onChange={(event) => onAuthorChange(event.target.value as AuthorFilter)}
      >
        {AUTHORS.map((value) => (
          <option key={value} value={value}>
            {i18n("ja", "authors")[value]}
          </option>
        ))}
      </select>
      <label htmlFor={sortId} className="visuallyHidden">
        {i18n("ja", "sortLabel")}
      </label>
      <select
        id={sortId}
        className={styles.select}
        value={sort}
        onChange={(event) => onSortChange(event.target.value as SortKey)}
      >
        {SORTS.map((value) => (
          <option key={value} value={value}>
            {i18n("ja", "sorts")[value]}
          </option>
        ))}
      </select>
      <button
        type="button"
        className={styles.viewButton}
        aria-label={viewLabel}
        title={viewLabel}
        onClick={() => onViewChange(view === "picture" ? "row" : "picture")}
      >
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path
            d={view === "picture" ? "M4 6h16M4 12h16M4 18h16" : "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z"}
          />
        </svg>
      </button>
    </div>
  );
}
