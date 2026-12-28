import { CreateLeanCanvasLink } from "@/features/home/components/CreateLeanCanvasLink";
import { BlockGrid } from "@/shared/components";
import { i18n } from "./i18n";
import styles from "./index.module.css";

export function HomeGuide() {
  return (
    <section id="guide" className={styles.guide}>
      <div className={styles.guideHead}>
        <h2>
          {i18n("ja", "guideTitle1")}
          <br />
          {i18n("ja", "guideTitle2")}
        </h2>
        <p>{i18n("ja", "guideLead")}</p>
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
        <CreateLeanCanvasLink>{i18n("ja", "openBlank")}</CreateLeanCanvasLink>
      </div>
    </section>
  );
}
