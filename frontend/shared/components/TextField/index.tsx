import { useId, type ComponentProps, type ReactNode } from "react";
import styles from "./index.module.css";

type Props = Omit<ComponentProps<"input">, "id" | "className"> & {
  label: string;
  help?: string;
  error?: string;
  labelAction?: ReactNode;
};

export function TextField({ label, help, error, labelAction, children, ...inputProps }: Props) {
  const id = useId();
  const messageId = `${id}-message`;
  // The error replaces the help, so that a rule worded the same in both is never shown twice.
  const message = error ?? help;
  const labelElement = (
    <label htmlFor={id} className={styles.label}>
      {label}
    </label>
  );

  return (
    <div className={styles.field}>
      {labelAction ? (
        <div className={styles.labelRow}>
          {labelElement}
          {labelAction}
        </div>
      ) : (
        labelElement
      )}
      <input
        {...inputProps}
        id={id}
        className={styles.input}
        aria-invalid={error ? true : undefined}
        aria-describedby={message ? messageId : undefined}
      />
      {message && (
        <p id={messageId} className={error ? styles.error : styles.help}>
          {message}
        </p>
      )}
      {children}
    </div>
  );
}
