import type { Metadata } from "next";
import { HomeGuide, HomeHero, HomeMessage, SignedInRedirect } from "@/features/home/components";
import { i18n } from "@/i18n";
import { Footer, Header } from "@/shared/components";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: `${i18n("common.appName", "ja")} | ${i18n("home.hero.heroTitle2", "ja")}`,
  description: `${i18n("home.hero.heroLead1", "ja")}${i18n("home.hero.heroLead2", "ja")}`,
};

export default function HomePage() {
  const links = [
    { href: "#guide", text: i18n("home.navGuide", "ja") },
    { href: "/canvases/example/1", text: i18n("common.example", "ja") },
    { href: "/login", text: i18n("common.login", "ja") },
  ];

  return (
    <div className={styles.page}>
      <SignedInRedirect />
      <Header links={links} />
      <main>
        <HomeHero />
        <HomeMessage />
        <HomeGuide kind="lean" />
        <HomeGuide kind="business" />
      </main>
      <Footer />
    </div>
  );
}
