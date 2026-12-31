import type { ListView } from "@/features/canvas/models/canvasList";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  view: ListView;
  onViewChange: (view: ListView) => void;
};

export function ViewToggle({ view, onViewChange }: Props) {
  const label =
    view === "picture" ? i18n("canvas.viewToggle.showRows", "ja") : i18n("canvas.viewToggle.showPictures", "ja");

  return (
    <button
      type="button"
      className={styles.button}
      aria-label={label}
      title={label}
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
  );
}
