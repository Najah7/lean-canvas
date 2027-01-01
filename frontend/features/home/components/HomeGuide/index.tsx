import { CreateCanvasLink } from "@/features/home/components/CreateCanvasLink";
import { BlockGrid } from "@/shared/components";
import { i18n } from "@/i18n";
import type { CanvasKind } from "@/shared/models/block";
import styles from "./index.module.css";

export function HomeGuide({ kind }: { kind: CanvasKind }) {
  return (
    <section className={styles.guide}>
      <div className={styles.guideHead}>
        <h3>
          {i18n(`home.guide.${kind}.title1`, "ja")}
          <br />
          {i18n(`home.guide.${kind}.title2`, "ja")}
        </h3>
        <p>{i18n(`home.guide.${kind}.lead`, "ja")}</p>
      </div>
      <div className={`${styles.guideFrame} frame oak`}>
        <div className={`${styles.sheet} linen`}>
          <BlockGrid kind={kind} className={styles.grid}>
            {(block) => (
              <div className={styles.block}>
                <h4 className={`brush ${block.color}`}>
                  {block.number}. {block.name}
                </h4>
                <p>{block.guide}</p>
              </div>
            )}
          </BlockGrid>
        </div>
      </div>
      <div className={styles.bottomAction}>
        <CreateCanvasLink kind={kind} />
      </div>
    </section>
  );
}
