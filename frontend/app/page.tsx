import type { Metadata } from "next";
import { HomeGuide, HomeHero } from "@/features/home/components";
import { Footer, Header } from "@/shared/components";
import { ja as t } from "./i18n/home/ja";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: t.metaTitle,
  description: t.metaDescription,
};

export default function HomePage() {
  const links = [
    { href: "#guide", text: t.navGuide },
    { href: "/canvas/example", text: t.navExample },
    { href: "/login", text: t.navLogin },
  ];

  return (
    <div className={styles.page}>
      <Header
        links={links}
      />
      <main>
        <HomeHero />
        <HomeGuide />
      </main>
      <Footer />
    </div>
  );
}
