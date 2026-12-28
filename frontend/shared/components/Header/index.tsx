import Link from "next/link";
import { Logo } from "@/shared/components/Logo";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  links?: { href: string; text: string }[];
};

export function Header({ links = [] }: Props) {
  return (
    <header className={styles.header}>
      <Logo />
      {links.length > 0 && (
        <nav aria-label={t.navLabel} className={styles.nav}>
          {links.map(({ href, text }) => (
            <Link key={href} href={href}>
              {text}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
