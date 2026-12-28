"use client";

import { useLayoutEffect, useState, type ComponentProps } from "react";
import { TextField } from "@/shared/components/TextField";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = Omit<ComponentProps<typeof TextField>, "type" | "labelAction">;

export function PasswordField(props: Props) {
  const [shown, setShown] = useState(false);

  // Cache Components only hides a page that is left, so the password would stay revealed.
  useLayoutEffect(() => {
    return () => setShown(false);
  }, []);

  return (
    <TextField
      {...props}
      type={shown ? "text" : "password"}
      // A revealed password is a text input, which browsers may otherwise "correct".
      autoCapitalize="none"
      spellCheck={false}
      labelAction={
        <button
          type="button"
          className={styles.toggle}
          aria-label={shown ? t.hideLabel : t.showLabel}
          onClick={() => setShown((current) => !current)}
        >
          {shown ? t.hide : t.show}
        </button>
      }
    />
  );
}
