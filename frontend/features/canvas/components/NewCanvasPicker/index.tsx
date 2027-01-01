import Link from "next/link";
import { useId } from "react";
import { CanvasThumbnail } from "@/features/canvas/components/CanvasThumbnail";
import { TEMPLATES } from "@/features/canvas/data/templates";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

const BLANKS = [
  { kind: "lean", href: "/canvases/new?kind=lean" },
  { kind: "business", href: "/canvases/new?kind=business" },
] as const;

export function NewCanvasPicker() {
  const headingId = useId();

  return (
    <section className={`${styles.section} linen`} aria-labelledby={headingId}>
      <div className={styles.inner}>
        <h2 id={headingId} className={styles.heading}>
          {i18n("canvas.picker.heading", "ja")}
        </h2>
        <div className={styles.grid}>
          {BLANKS.map(({ kind, href }) => (
            <Link key={kind} className={styles.pick} href={href}>
              <span className={styles.picture}>
                <CanvasThumbnail kind={kind} frame="walnut" size="template" />
                <span className={styles.plus} aria-hidden="true">
                  <svg
                    width="58"
                    height="58"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M12 4c-.3 5 .3 11 0 16M4 12c5-.4 11 .4 16 0" />
                  </svg>
                </span>
              </span>
              <span className={styles.label}>{i18n(`canvas.picker.blank.${kind}`, "ja")}</span>
            </Link>
          ))}
          {TEMPLATES.map(({ id, label, content }) => (
            <Link key={id} className={styles.pick} href={`/canvases/new?template=${id}`}>
              <span className={styles.picture}>
                <CanvasThumbnail kind={content.kind} frame={content.frame} blocks={content.blocks} size="template" />
              </span>
              <span className={styles.label}>{label}</span>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
