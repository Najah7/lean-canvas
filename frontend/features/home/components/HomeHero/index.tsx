import { CreateLeanCanvasLink } from "@/features/home/components/CreateLeanCanvasLink";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

export function HomeHero() {
  return (
    <section className={styles.heroSection}>
      <div className={`${styles.heroFrame} frame walnut`}>
        <div className={styles.hero}>
          <h1>
            {t.heroTitle1}
            <br />
            {t.heroTitle2}
          </h1>
          <p>
            {t.heroLead1}
            <br />
            {t.heroLead2}
          </p>
          <div className={styles.heroActions}>
            <CreateLeanCanvasLink>{t.start}</CreateLeanCanvasLink>
            <a href="#guide" className={styles.sub}>
              {t.seeGuide}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
