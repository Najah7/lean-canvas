import { FRAMES } from "@/features/canvas/data/frames";
import type { Frame } from "@/features/canvas/models/canvas";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  value: Frame;
  onChange: (frame: Frame) => void;
};

export function FramePicker({ value, onChange }: Props) {
  return (
    <div role="group" aria-label={i18n("canvas.preview.chooseFrame", "ja")} className={styles.picker}>
      <span>{i18n("canvas.preview.chooseFrame", "ja")}</span>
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
