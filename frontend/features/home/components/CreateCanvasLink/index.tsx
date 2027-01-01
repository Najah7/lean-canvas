import Link from "next/link";
import { i18n } from "@/i18n";
import type { CanvasKind } from "@/shared/models/block";
import styles from "./index.module.css";

export function CreateCanvasLink({ kind }: { kind: CanvasKind }) {
  return (
    <Link href={`/canvases/new?kind=${kind}`} className={`${styles.cta} cta`}>
      {i18n(`common.write.${kind}`, "ja")}
    </Link>
  );
}
