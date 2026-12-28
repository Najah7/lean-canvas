"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { ja as authText } from "@/features/auth/i18n/ja";
import { Header } from "@/shared/components";
import type { BrushColor } from "@/shared/models/block";
import { toast } from "@/shared/notification/toast";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

type Props = {
  heading: string;
  color: BrushColor;
  lead: string;
  switchText: string;
  switchLink: { href: string; text: string };
  children: ReactNode;
};

export function AuthLayout({ heading, color, lead, switchText, switchLink, children }: Props) {
  return (
    <div className={styles.page}>
      <Header />
      <main className={styles.main}>
        <div className={`${styles.card} frame walnut`}>
          <div className={`${styles.sheet} linen`}>
            <h1 className={`${styles.heading} brush ${color}`}>{heading}</h1>
            <p className={styles.lead}>{lead}</p>
            {children}
            <p className={styles.divider}>{t.or}</p>
            <button type="button" className={styles.google} onClick={() => toast.info(authText.notReady)}>
              {t.google}
            </button>
          </div>
        </div>
        <p className={styles.switch}>
          {switchText} <Link href={switchLink.href}>{switchLink.text}</Link>
        </p>
      </main>
    </div>
  );
}
