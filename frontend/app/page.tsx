import type { Metadata } from "next";
import { HomeGuide, HomeHero, SignedInRedirect } from "@/features/home/components";
import { Footer, Header } from "@/shared/components";
import { i18n } from "./i18n/home";
import styles from "./page.module.css";

export const metadata: Metadata = {
  title: i18n("ja", "metaTitle"),
  description: i18n("ja", "metaDescription"),
};

export default function HomePage() {
  const links = [
    { href: "#guide", text: i18n("ja", "navGuide") },
    { href: "/canvases/example/1", text: i18n("ja", "navExample") },
    { href: "/login", text: i18n("ja", "navLogin") },
  ];

  return (
    <div className={styles.page}>
      <SignedInRedirect />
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
