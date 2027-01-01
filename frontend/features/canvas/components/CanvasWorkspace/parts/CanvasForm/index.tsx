import { useForm } from "react-hook-form";
import type { BlockKey, SubFieldKey } from "@/shared/models/block";
import { BLOCKS } from "@/shared/data/blocks";
import type { CanvasContent } from "@/features/canvas/models/canvas";
import { MAX_BLOCK_LENGTH, MAX_SUB_FIELD_LENGTH, MAX_TITLE_LENGTH } from "@/features/canvas/models/limits";
import { isTooLong } from "@/shared/models/textLength";
import { i18n } from "@/i18n";
import { LengthNotice } from "./parts";
import styles from "./index.module.css";

type Store = {
  setTitle: (title: string) => void;
  setBlock: (key: BlockKey | SubFieldKey, value: string) => void;
};

type Props = {
  canvas: CanvasContent;
  ready: boolean;
  store?: Store;
  onActiveChange: (key: BlockKey | null) => void;
};

export function CanvasForm({ canvas, ready, store, onActiveChange }: Props) {
  // The store owns the content and saves it; the form follows it, so that a canvas opened later replaces the fields.
  const { register } = useForm<CanvasContent>({ values: canvas });

  return (
    <section className={`${styles.form} linen`} aria-label={i18n("canvas.form.formLabel", "ja")}>
      <h1 className={styles.heading}>{i18n("canvas.form.heading", "ja")}</h1>
      <p className={styles.lead}>{i18n("canvas.form.lead", "ja")}</p>

      <label htmlFor="f-title" className={styles.titleLabel}>
        {i18n("canvas.form.titleLabel", "ja")}
      </label>
      <input
        id="f-title"
        className={styles.field}
        {...register("title", {
          onChange: (event) => store?.setTitle(event.target.value),
        })}
        readOnly={!ready}
        aria-invalid={isTooLong(canvas.title, MAX_TITLE_LENGTH) || undefined}
        aria-describedby={isTooLong(canvas.title, MAX_TITLE_LENGTH) ? "f-title-length" : undefined}
      />
      <LengthNotice id="f-title-length" value={canvas.title} max={MAX_TITLE_LENGTH} />

      <div className={styles.blocks}>
        {BLOCKS[canvas.kind].map(({ key, number, color, name, prompt, rows, sub }) => (
          <div key={key} onFocus={() => onActiveChange(key)} onBlur={() => onActiveChange(null)}>
            <label htmlFor={`f-${key}`} className={`${styles.blockLabel} brush ${color}`}>
              {number}. {name}
            </label>
            <textarea
              id={`f-${key}`}
              className={`${styles.field} ${styles.area}`}
              rows={rows}
              placeholder={prompt}
              {...register(`blocks.${key}`, {
                onChange: (event) => store?.setBlock(key, event.target.value),
              })}
              readOnly={!ready}
              aria-invalid={isTooLong(canvas.blocks[key], MAX_BLOCK_LENGTH) || undefined}
              aria-describedby={isTooLong(canvas.blocks[key], MAX_BLOCK_LENGTH) ? `f-${key}-length` : undefined}
            />
            <LengthNotice id={`f-${key}-length`} value={canvas.blocks[key]} max={MAX_BLOCK_LENGTH} />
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
                        onChange: (event) => store?.setBlock(sub.key, event.target.value),
                      })}
                      readOnly={!ready}
                      aria-invalid={isTooLong(canvas.blocks[sub.key], MAX_SUB_FIELD_LENGTH) || undefined}
                      aria-describedby={
                        isTooLong(canvas.blocks[sub.key], MAX_SUB_FIELD_LENGTH) ? `f-${sub.key}-length` : undefined
                      }
                    />
                  );
                })()}
              </div>
            )}
            {sub && (
              <LengthNotice id={`f-${sub.key}-length`} value={canvas.blocks[sub.key]} max={MAX_SUB_FIELD_LENGTH} />
            )}
          </div>
        ))}
      </div>
    </section>
  );
}
