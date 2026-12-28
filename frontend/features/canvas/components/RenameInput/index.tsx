"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  title: string;
  placeholder: string;
  /** A null title means the rename was cancelled. */
  onEnd: (title: string | null, byKeyboard: boolean) => void;
};

export function RenameInput({ title, placeholder, onEnd }: Props) {
  const [value, setValue] = useState(title);
  const inputRef = useRef<HTMLInputElement>(null);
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
    inputRef.current?.focus();
    inputRef.current?.select();
  }, []);

  function end(next: string | null, byKeyboard: boolean) {
    if (ended.current) return;
    ended.current = true;
    onEnd(next, byKeyboard);
  }

  return (
    <>
      <label htmlFor={id} className="visuallyHidden">
        {t.label}
      </label>
      <input
        ref={inputRef}
        id={id}
        className={styles.input}
        type="text"
        value={value}
        placeholder={placeholder}
        onChange={(event) => setValue(event.target.value)}
        onBlur={() => end(value, false)}
        onKeyDown={(event) => {
          // Safari reports the Enter that ends an IME composition only through keyCode 229.
          if (event.nativeEvent.isComposing || event.keyCode === 229) return;
          if (event.key !== "Enter" && event.key !== "Escape") return;
          event.preventDefault();
          end(event.key === "Enter" ? value : null, true);
        }}
      />
    </>
  );
}
