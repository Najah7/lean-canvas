import { i18n } from "@/i18n";
import styles from "./index.module.css";

const TABS = [
  { key: "form", label: i18n("canvas.layout.write", "ja") },
  { key: "viewer", label: i18n("canvas.layout.view", "ja") },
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
