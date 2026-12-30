import { CreateLeanCanvasLink } from "@/features/home/components/CreateLeanCanvasLink";
import { BlockGrid } from "@/shared/components";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function HomeGuide() {
  return (
    <section id="guide" className={styles.guide}>
      <div className={styles.guideHead}>
        <h2>
          {i18n("home.guide.guideTitle1", "ja")}
          <br />
          {i18n("home.guide.guideTitle2", "ja")}
        </h2>
        <p>{i18n("home.guide.guideLead", "ja")}</p>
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
        <CreateLeanCanvasLink>{i18n("common.openBlankCanvas", "ja")}</CreateLeanCanvasLink>
      </div>
    </section>
  );
}
