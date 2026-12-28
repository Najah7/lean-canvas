import { CreateLeanCanvasLink } from "@/features/home/components/CreateLeanCanvasLink";
import { i18n } from "./i18n";
import styles from "./index.module.css";

export function HomeHero() {
  return (
    <section className={styles.heroSection}>
      <div className={`${styles.heroFrame} frame walnut`}>
        <div className={styles.hero}>
          <h1>
            {i18n("ja", "heroTitle1")}
            <br />
            {i18n("ja", "heroTitle2")}
          </h1>
          <p>
            {i18n("ja", "heroLead1")}
            <br />
            {i18n("ja", "heroLead2")}
          </p>
          <div className={styles.heroActions}>
            <CreateLeanCanvasLink>{i18n("ja", "start")}</CreateLeanCanvasLink>
            <a href="#guide" className={styles.sub}>
              {i18n("ja", "seeGuide")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
