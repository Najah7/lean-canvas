import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  checked: boolean;
  onChange: (checked: boolean) => void;
};

export function DiffToggle({ checked, onChange }: Props) {
  return (
    <div className={styles.toggle}>
      <label className={styles.label}>
        <input
          type="checkbox"
          className={styles.checkbox}
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
        />
        {i18n("canvas.history.showDiff", "ja")}
      </label>
      <p className={styles.legend}>
        <span className={styles.added}>{i18n("canvas.history.legendAdded", "ja")}</span>
        <span className={styles.removed}>{i18n("canvas.history.legendRemoved", "ja")}</span>
      </p>
    </div>
  );
}
