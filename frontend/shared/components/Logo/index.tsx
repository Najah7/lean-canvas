import Link from "next/link";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function Logo({ href = "/" }: { href?: string }) {
  return (
    <Link href={href} className={styles.logo}>
      <svg width="34" height="30" viewBox="0 0 34 30" fill="none" aria-hidden="true">
        <rect x="2" y="2" width="30" height="26" stroke="#d9b15c" strokeWidth="4" />
        <rect x="6" y="6" width="22" height="18" fill="#f5f4f0" />
        <path d="M8 20c4-9 7-9 8-5s4 2 9-6" stroke="#dc4a33" strokeWidth="3" strokeLinecap="round" />
      </svg>
      {i18n("common.appName", "ja")}
    </Link>
  );
}
