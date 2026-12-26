import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

const TABS = [
  { key: "form", label: t.write },
  { key: "viewer", label: t.view },
] as const;

type Props = {
  value: (typeof TABS)[number]["key"];
  onChange: (value: Props["value"]) => void;
};

export function ViewTabs({ value, onChange }: Props) {
  return (
    <div className={styles.tabs}>
      {TABS.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          className={styles.tab}
          onClick={() => onChange(key)}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
