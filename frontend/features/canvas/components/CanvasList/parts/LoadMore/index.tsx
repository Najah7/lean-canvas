import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  loading: boolean;
  onLoad: () => void;
};

export function LoadMore({ loading, onLoad }: Props) {
  return (
    <div className={styles.area}>
      {/* Not disabled while loading, because a disabled button loses the focus. */}
      <button type="button" className={styles.button} aria-disabled={loading} onClick={loading ? undefined : onLoad}>
        {loading ? i18n("canvas.list.loading", "ja") : i18n("canvas.list.more", "ja")}
      </button>
    </div>
  );
}
