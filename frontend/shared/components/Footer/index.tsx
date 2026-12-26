import { ja as t } from "./i18n/ja";
import styles from "./index.module.css";

/** Required by the license. Do not remove. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        <a href="https://leanstack.com/leancanvas">{t.leanCanvas}</a>{" "}
        {t.author}{" "}
        <a href="https://www.strategyzer.com">{t.businessModelCanvas}</a>{" "}
        {t.origin}
        <br />
        {t.changes}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">{t.license}</a>{" "}
        {t.usage}
      </p>
    </footer>
  );
}
