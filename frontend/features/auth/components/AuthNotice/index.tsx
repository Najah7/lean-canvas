import Link from "next/link";
import styles from "./index.module.css";

type Props = {
  message: string;
  note?: string;
  action?: { text: string } & ({ href: string } | { onClick: () => void });
};

export function AuthNotice({ message, note, action }: Props) {
  return (
    <div className={styles.notice} role="status">
      <p className={styles.message}>{message}</p>
      {note && <p className={styles.note}>{note}</p>}
      {action &&
        ("href" in action ? (
          <Link href={action.href} className={styles.action}>
            {action.text}
          </Link>
        ) : (
          <button type="button" className={styles.action} onClick={action.onClick}>
            {action.text}
          </button>
        ))}
    </div>
  );
}
