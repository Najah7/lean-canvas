import type { Metadata } from "next";
import { Klee_One, Zen_Kaku_Gothic_New } from "next/font/google";
import { i18n } from "@/i18n";
import { QueryProvider } from "@/shared/components";
import { ConfirmDialog } from "@/shared/confirm";
import { Toaster } from "@/shared/notification/toast";
import "./globals.css";

const klee = Klee_One({
  weight: ["400", "600"],
  variable: "--font-klee",
  preload: false,
  display: "swap",
});

const zenKaku = Zen_Kaku_Gothic_New({
  weight: ["400", "500", "700"],
  variable: "--font-zen-kaku",
  preload: false,
  display: "swap",
});

export const metadata: Metadata = {
  title: { template: `%s | ${i18n("common.appName", "ja")}`, default: i18n("common.appName", "ja") },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ja" className={`${klee.variable} ${zenKaku.variable}`}>
      <body>
        <QueryProvider>{children}</QueryProvider>
        <Toaster />
        <ConfirmDialog />
      </body>
    </html>
  );
}
