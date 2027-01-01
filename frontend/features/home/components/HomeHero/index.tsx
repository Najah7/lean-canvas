import { CreateCanvasLink } from "@/features/home/components/CreateCanvasLink";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function HomeHero() {
  return (
    <section className={styles.heroSection}>
      <div className={`${styles.heroFrame} frame walnut`}>
        <div className={styles.hero}>
          <h1>
            {i18n("home.hero.heroTitle1", "ja")}
            <br />
            {i18n("home.hero.heroTitle2", "ja")}
          </h1>
          <p>
            {i18n("home.hero.heroLead1", "ja")}
            <br />
            {i18n("home.hero.heroLead2", "ja")}
          </p>
          <div className={styles.heroActions}>
            <div className={styles.starts}>
              <CreateCanvasLink kind="lean" />
              <CreateCanvasLink kind="business" />
            </div>
            <a href="#guide" className={styles.sub}>
              {i18n("home.hero.seeGuide", "ja")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
