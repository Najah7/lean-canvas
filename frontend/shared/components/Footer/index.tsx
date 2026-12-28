import { i18n } from "./i18n";
import styles from "./index.module.css";

/** Required by the license. Do not remove. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        <a href="https://leanstack.com/leancanvas">{i18n("ja", "leanCanvas")}</a>{" "}
        {i18n("ja", "author")}{" "}
        <a href="https://www.strategyzer.com">{i18n("ja", "businessModelCanvas")}</a>{" "}
        {i18n("ja", "origin")}
        <br />
        {i18n("ja", "changes")}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">{i18n("ja", "license")}</a>{" "}
        {i18n("ja", "usage")}
      </p>
    </footer>
  );
}
