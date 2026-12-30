"use client";

import Link from "next/link";
import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from "react";
import styles from "./index.module.css";

export type MenuItem = { label: string; danger?: boolean } & (
  | { href: string; onSelect?: never }
  | { href?: never; onSelect: () => void }
);

type Props = {
  label: string;
  items: readonly MenuItem[];
  triggerClassName: string;
  /** Lets the parent find this trigger again to give it back the focus. */
  triggerKey?: string;
  onOpen?: () => void;
  children: ReactNode;
};

// Opened near the bottom of a scrolling list, the items would be cut off. Outside the component, to run only once.
const reveal = (list: HTMLUListElement | null) => list?.scrollIntoView({ block: "nearest" });

export function Menu({ label, items, triggerClassName, triggerKey, onOpen, children }: Props) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const listId = useId();

  // Hidden pages stay mounted, and must not come back with the menu still open.
  useLayoutEffect(() => () => setOpen(false), []);

  useEffect(() => {
    if (!open) return;
    function closeOnOutsidePress(event: PointerEvent) {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    }
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      triggerRef.current?.focus();
    }
    document.addEventListener("pointerdown", closeOnOutsidePress);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("pointerdown", closeOnOutsidePress);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  return (
    <div
      ref={rootRef}
      className={styles.root}
      onBlur={(event) => {
        // No related target happens when Safari presses a button, which it does not focus.
        const next = event.relatedTarget;
        if (next && !event.currentTarget.contains(next)) setOpen(false);
      }}
    >
      <button
        ref={triggerRef}
        type="button"
        className={triggerClassName}
        aria-label={label}
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        data-menu-key={triggerKey}
        onClick={(event) => {
          // Safari does not focus a clicked button, and tabbing out is detected from the focus.
          event.currentTarget.focus();
          if (!open) onOpen?.();
          setOpen(!open);
        }}
      >
        {children}
      </button>
      {open && (
        <ul ref={reveal} id={listId} className={`${styles.list} linen`}>
          {items.map((item) => {
            const className = item.danger ? `${styles.item} ${styles.danger}` : styles.item;
            return (
              <li key={item.label}>
                {item.href !== undefined ? (
                  <Link className={className} href={item.href} onClick={() => setOpen(false)}>
                    {item.label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={className}
                    onClick={() => {
                      setOpen(false);
                      triggerRef.current?.focus();
                      item.onSelect();
                    }}
                  >
                    {item.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
