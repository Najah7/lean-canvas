import Link from "next/link";
import styles from "./index.module.css";

type Props = {
  children: string;
};

export function CreateLeanCanvasLink({ children }: Props) {
  return (
    <Link href="/canvases/new" className={`${styles.cta} cta`}>
      {children}
    </Link>
  );
}
