import { useId } from "react";
import { changesBetween, type Version } from "@/features/canvas/models/revision";
import { i18n } from "@/i18n";
import { DiffSheet } from "./parts";
import styles from "./index.module.css";

type Props = {
  version: Version;
  showDiff: boolean;
  now: Date;
};

export function VersionPreview({ version, showDiff, now }: Props) {
  const headingId = useId();
  const changes = changesBetween(version.previous, version.content);
  const date = i18n("canvas.history.dateTime", "ja")(new Date(version.at), now);
  const notes = [
    version.current && i18n("canvas.history.currentNote", "ja"),
    changes.blocks.length > 0 && i18n("canvas.history.changedCount", "ja")(changes.blocks.length),
  ].filter(Boolean);

  return (
    <section aria-labelledby={headingId}>
      <div className={styles.heading} aria-live="polite">
        <h1 id={headingId} className={styles.title}>
          {i18n("canvas.history.versionHeading", "ja")(date)}
        </h1>
        <p className={styles.note}>{notes.join("・")}</p>
      </div>
      <DiffSheet
        content={version.content}
        // Compared with itself, a version is shown as it is.
        base={showDiff ? (version.previous ?? undefined) : version.content}
        titleAdded={showDiff && changes.title}
      />
    </section>
  );
}
