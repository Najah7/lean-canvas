import { FRAMES } from "@/features/canvas/data/frames";
import type { Frame } from "@/features/canvas/models/canvas";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  value: Frame;
  onChange: (frame: Frame) => void;
};

export function FramePicker({ value, onChange }: Props) {
  return (
    <div role="group" aria-label={t.chooseFrame} className={styles.picker}>
      <span>{t.chooseFrame}</span>
      {FRAMES.map(({ key, label }) => (
        <button
          key={key}
          type="button"
          aria-pressed={value === key}
          className={styles.choice}
          onClick={() => onChange(key)}
        >
          <span aria-hidden="true" className={`${styles.swatch} frame ${key}`} />
          {label}
        </button>
      ))}
    </div>
  );
}
