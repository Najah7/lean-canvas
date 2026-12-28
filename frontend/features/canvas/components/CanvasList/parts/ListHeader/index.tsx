import { useId } from "react";
import { AccountMenu, Logo } from "@/shared/components";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  search: string;
  onSearchChange: (search: string) => void;
  displayName: string;
  onMenuOpen: () => void;
};

export function ListHeader({ search, onSearchChange, displayName, onMenuOpen }: Props) {
  const id = useId();

  return (
    <header className={styles.header}>
      <Logo />
      <div className={`${styles.search} linen`}>
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M20 20l-4-4" />
        </svg>
        <label htmlFor={id} className="visuallyHidden">
          {i18n("ja", "search")}
        </label>
        <input
          id={id}
          type="search"
          className={styles.input}
          placeholder={i18n("ja", "search")}
          value={search}
          onChange={(event) => onSearchChange(event.target.value)}
        />
      </div>
      <AccountMenu displayName={displayName} onOpen={onMenuOpen} />
    </header>
  );
}
