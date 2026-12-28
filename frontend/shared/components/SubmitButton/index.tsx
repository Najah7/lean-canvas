import styles from "./index.module.css";

export function SubmitButton({ text, disabled }: { text: string; disabled: boolean }) {
  return (
    <button type="submit" className={`${styles.button} cta`} disabled={disabled}>
      {text}
    </button>
  );
}
