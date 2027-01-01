import { i18n } from "@/i18n";
import styles from "./index.module.css";

export function HomeMessage() {
  return (
    <section id="guide" className={styles.message}>
      <h2>
        {i18n("home.message.messageTitle1", "ja")}
        <br />
        {i18n("home.message.messageTitle2", "ja")}
      </h2>
    </section>
  );
}
