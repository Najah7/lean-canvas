import styles from "./index.module.css";

type Props<Key extends string> = {
  tabs: readonly { key: Key; label: string }[];
  value: Key;
  onChange: (value: Key) => void;
};

export function ViewTabs<Key extends string>({ tabs, value, onChange }: Props<Key>) {
  return (
    <div className={styles.tabs}>
      {tabs.map(({ key, label }) => (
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
