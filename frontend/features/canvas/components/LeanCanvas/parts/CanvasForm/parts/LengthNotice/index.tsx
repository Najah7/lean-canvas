import { i18n } from "@/i18n";
import { countCharacters, isTooLong } from "@/shared/models/textLength";
import styles from "./index.module.css";

type Props = {
  id: string;
  value: string;
  max: number;
};

export function LengthNotice({ id, value, max }: Props) {
  if (!isTooLong(value, max)) return null;
  return (
    <p id={id} className={styles.notice}>
      {i18n("canvas.form.tooLong", "ja")(countCharacters(value), max)}
    </p>
  );
}
