import Link from "next/link";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  links: { href: string; text: string }[];
};

export function Header({ links }: Props) {
  return (
    <header className={styles.header}>
      <Link href="/" className={styles.logo}>
        <svg width="34" height="30" viewBox="0 0 34 30" fill="none" aria-hidden="true">
          <rect x="2" y="2" width="30" height="26" stroke="#d9b15c" strokeWidth="4" />
          <rect x="6" y="6" width="22" height="18" fill="#f5f4f0" />
          <path d="M8 20c4-9 7-9 8-5s4 2 9-6" stroke="#dc4a33" strokeWidth="3" strokeLinecap="round" />
        </svg>
        {t.brand}
      </Link>
      <nav aria-label={t.navLabel} className={styles.nav}>
        {links.map(({ href, text }) => (
          <Link key={href} href={href}>
            {text}
          </Link>
        ))}
      </nav>
    </header>
  );
}
