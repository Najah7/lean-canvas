import type { BlockKey } from "@/shared/models/block";
import { BLOCKS } from "@/shared/data/blocks";
import type { LeanCanvas } from "@/features/canvas/models/canvas";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  canvas: LeanCanvas;
  ready: boolean;
  onChange: (change: (current: LeanCanvas) => LeanCanvas) => void;
  onActiveChange: (key: BlockKey | null) => void;
};

export function CanvasForm({ canvas, ready, onChange, onActiveChange }: Props) {
  return (
    <section className={`${styles.form} linen`} aria-label={t.formLabel}>
      <h1 className={styles.heading}>{t.heading}</h1>
      <p className={styles.lead}>{t.lead}</p>

      <label htmlFor="f-title" className={styles.titleLabel}>
        {t.titleLabel}
      </label>
      <input
        id="f-title"
        className={styles.field}
        value={canvas.title}
        readOnly={!ready}
        onChange={(event) => {
          const title = event.target.value;
          onChange((current) => ({ ...current, title }));
        }}
      />

      <div className={styles.blocks}>
        {BLOCKS.map(({ key, number, color, name, prompt, rows, sub }) => (
          <div
            key={key}
            onFocus={() => onActiveChange(key)}
            onBlur={() => onActiveChange(null)}
          >
            <label htmlFor={`f-${key}`} className={`${styles.blockLabel} brush ${color}`}>
              {number}. {name}
            </label>
            <textarea
              id={`f-${key}`}
              className={`${styles.field} ${styles.area}`}
              rows={rows}
              placeholder={prompt}
              value={canvas.blocks[key]}
              readOnly={!ready}
              onChange={(event) => {
                const value = event.target.value;
                onChange((current) => ({
                  ...current,
                  blocks: { ...current.blocks, [key]: value },
                }));
              }}
            />
            {sub && (
              <div className={styles.sub}>
                <label htmlFor={`f-${sub.key}`}>{sub.label}</label>
                {(() => {
                  const Field = sub.multiline ? "textarea" : "input";
                  return (
                    <Field
                      id={`f-${sub.key}`}
                      className={`${styles.field} ${sub.multiline ? styles.list : ""}`}
                      // Browsers without field-sizing still need to grow with line breaks.
                      rows={sub.multiline ? canvas[sub.key].split("\n").length : undefined}
                      value={canvas[sub.key]}
                      readOnly={!ready}
                      onChange={(event) => {
                        const value = event.target.value;
                        onChange((current) => ({ ...current, [sub.key]: value }));
                      }}
                    />
                  );
                })()}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
