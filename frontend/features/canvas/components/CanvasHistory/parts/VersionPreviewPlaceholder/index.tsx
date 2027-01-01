import { SheetLayout } from "@/features/canvas/layout/SheetLayout";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function VersionPreviewPlaceholder() {
  return (
    <>
      <p role="status" className={styles.loading}>
        {i18n("canvas.history.loading", "ja")}
      </p>
      <SheetLayout kind="lean" frame="walnut" title={" "} text={() => null} />
    </>
  );
}
