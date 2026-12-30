import { i18n } from "@/i18n";
import styles from "./index.module.css";

/** Required by the license. Do not remove. */
export function Footer() {
  return (
    <footer className={styles.footer}>
      <p>
        <a href="https://leanstack.com/leancanvas">{i18n("common.footer.leanCanvas", "ja")}</a>{" "}
        {i18n("common.footer.author", "ja")}{" "}
        <a href="https://www.strategyzer.com">{i18n("common.footer.businessModelCanvas", "ja")}</a>{" "}
        {i18n("common.footer.origin", "ja")}
        <br />
        {i18n("common.footer.changes", "ja")}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/">{i18n("common.footer.license", "ja")}</a>{" "}
        {i18n("common.footer.usage", "ja")}
      </p>
    </footer>
  );
}
