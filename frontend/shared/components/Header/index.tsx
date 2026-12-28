import Link from "next/link";
import { Logo } from "@/shared/components/Logo";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Props = {
  links?: { href: string; text: string }[];
};

export function Header({ links = [] }: Props) {
  return (
    <header className={styles.header}>
      <Logo />
      {links.length > 0 && (
        <nav aria-label={i18n("ja", "navLabel")} className={styles.nav}>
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
