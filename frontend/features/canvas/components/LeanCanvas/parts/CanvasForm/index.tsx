import { useForm } from "react-hook-form";
import type { BlockKey } from "@/shared/models/block";
import { BLOCKS } from "@/shared/data/blocks";
import type { CanvasChange, CanvasContent } from "@/features/canvas/models/canvas";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  canvas: CanvasContent;
  ready: boolean;
  onChange: (change: CanvasChange) => void;
  onActiveChange: (key: BlockKey | null) => void;
};

export function CanvasForm({ canvas, ready, onChange, onActiveChange }: Props) {
  // The store owns the content and saves it; the form follows it, so that a canvas opened later replaces the fields.
  const { register } = useForm<CanvasContent>({ values: canvas });

  return (
    <section className={`${styles.form} linen`} aria-label={i18n("ja", "formLabel")}>
      <h1 className={styles.heading}>{i18n("ja", "heading")}</h1>
      <p className={styles.lead}>{i18n("ja", "lead")}</p>

      <label htmlFor="f-title" className={styles.titleLabel}>
        {i18n("ja", "titleLabel")}
      </label>
      <input
        id="f-title"
        className={styles.field}
        {...register("title", {
          onChange: (event) => {
            const title = event.target.value;
            onChange((current) => ({ ...current, title }));
          },
        })}
        readOnly={!ready}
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
              {...register(`blocks.${key}`, {
                onChange: (event) => {
                  const value = event.target.value;
                  onChange((current) => ({
                    ...current,
                    blocks: { ...current.blocks, [key]: value },
                  }));
                },
              })}
              readOnly={!ready}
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
                      rows={sub.multiline ? canvas.blocks[sub.key].split("\n").length : undefined}
                      {...register(`blocks.${sub.key}`, {
                        onChange: (event) => {
                          const value = event.target.value;
                          onChange((current) => ({ ...current, blocks: { ...current.blocks, [sub.key]: value } }));
                        },
                      })}
                      readOnly={!ready}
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
