import { useId, type ReactNode } from "react";
import { Footer } from "@/shared/components";
import { i18n } from "@/i18n";
import styles from "./index.module.css";

type Props = {
  header: ReactNode;
  picker: ReactNode;
  toolbar: ReactNode;
  children: ReactNode;
};

export function CanvasListLayout({ header, picker, toolbar, children }: Props) {
  const headingId = useId();

  return (
    <div className={styles.page}>
      {header}
      <main>
        {picker}
        <section className={styles.recent} aria-labelledby={headingId}>
          <div className={styles.bar}>
            <h1 id={headingId} className={styles.heading}>
              {i18n("canvas.list.heading", "ja")}
            </h1>
            {toolbar}
          </div>
          {children}
        </section>
      </main>
      <Footer />
    </div>
  );
}
