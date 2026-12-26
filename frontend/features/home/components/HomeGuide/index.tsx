import { CreateLeanCanvasLink } from "@/features/home/components/CreateLeanCanvasLink";
import { BlockGrid } from "@/shared/components";
import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

export function HomeGuide() {
  return (
    <section id="guide" className={styles.guide}>
      <div className={styles.guideHead}>
        <h2>
          {t.guideTitle1}
          <br />
          {t.guideTitle2}
        </h2>
        <p>{t.guideLead}</p>
      </div>
      <div className={`${styles.guideFrame} frame oak`}>
        <div className={`${styles.sheet} linen`}>
          <BlockGrid className={styles.grid}>
            {(block) => (
              <div className={styles.block}>
                <h3 className={`brush ${block.color}`}>
                  {block.number}. {block.name}
                </h3>
                <p>{block.guide}</p>
              </div>
            )}
          </BlockGrid>
        </div>
      </div>
      <div className={styles.bottomAction}>
        <CreateLeanCanvasLink>{t.openBlank}</CreateLeanCanvasLink>
      </div>
    </section>
  );
}
