import Link from "next/link";
import { Logo } from "@/shared/components/Logo";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  homeHref?: string;
  links?: { href: string; text: string }[];
};

export function Header({ homeHref, links = [] }: Props) {
  return (
    <header className={styles.header}>
      <Logo href={homeHref} />
      {links.length > 0 && (
        <nav aria-label={i18n("common.header.navLabel", "ja")} className={styles.nav}>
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
