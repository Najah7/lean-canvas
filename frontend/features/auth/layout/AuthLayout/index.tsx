"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { i18n as authI18n } from "@/features/auth/i18n";
import { Header } from "@/shared/components";
import type { BrushColor } from "@/shared/models/block";
import { toast } from "@/shared/notification/toast";
import { i18n } from "./i18n";
import styles from "./index.module.css";

// Hidden until signing in with Google is implemented.
const GOOGLE_LOGIN_ENABLED: boolean = false;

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
            {GOOGLE_LOGIN_ENABLED && (
              <>
                <p className={styles.divider}>{i18n("ja", "or")}</p>
                <button type="button" className={styles.google} onClick={() => toast.info(authI18n("ja", "notReady"))}>
                  {i18n("ja", "google")}
                </button>
              </>
            )}
          </div>
        </div>
        <p className={styles.switch}>
          {switchText} <Link href={switchLink.href}>{switchLink.text}</Link>
        </p>
      </main>
    </div>
  );
}
