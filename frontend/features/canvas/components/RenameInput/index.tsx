"use client";

import { useEffect, useId, useLayoutEffect, useRef } from "react";
import { useForm } from "react-hook-form";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  title: string;
  placeholder: string;
  onCommit: (title: string, byKeyboard: boolean) => void;
  /** Only the keyboard can cancel. */
  onCancel: () => void;
};

export function RenameInput({ title, placeholder, onCommit, onCancel }: Props) {
  const { register, getValues, setFocus } = useForm({ defaultValues: { title } });
  const field = register("title");
  const ended = useRef(false);
  const id = useId();

  // Enter and Escape are followed by a blur, and hiding the page must not save.
  useLayoutEffect(() => {
    ended.current = false;
    return () => {
      ended.current = true;
    };
  }, []);

  useEffect(() => {
    setFocus("title", { shouldSelect: true });
  }, [setFocus]);

  function end(notify: () => void) {
    if (ended.current) return;
    ended.current = true;
    notify();
  }

  return (
    <>
      <label htmlFor={id} className="visuallyHidden">
        {i18n("ja", "label")}
      </label>
      <input
        {...field}
        id={id}
        className={styles.input}
        type="text"
        placeholder={placeholder}
        onBlur={(event) => {
          void field.onBlur(event);
          end(() => onCommit(getValues("title"), false));
        }}
        onKeyDown={(event) => {
          // Safari reports the Enter that ends an IME composition only through keyCode 229.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key !== "Enter" && event.key !== "Escape") return;
          event.preventDefault();
          end(event.key === "Enter" ? () => onCommit(getValues("title"), true) : onCancel);
        }}
      />
    </>
  );
}
