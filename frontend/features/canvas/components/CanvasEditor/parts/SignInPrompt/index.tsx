import Link from "next/link";
import { i18n } from "./i18n";
import styles from "./index.module.css";

type Store = {
  dismissSignIn: () => void;
  prepareSignIn: () => void;
};

// Defined outside, so that it runs when the element appears and not on every render.
function show(element: HTMLDivElement | null) {
  if (element && !element.matches(":popover-open")) element.showPopover();
}

export function SignInPrompt({ store }: { store: Store }) {
  return (
    <div
      ref={show}
      popover="auto"
      role="dialog"
      aria-labelledby="sign-in-heading"
      className={styles.popover}
      onToggle={(event) => {
        if (event.newState === "closed") store.dismissSignIn();
      }}
    >
      <h2 id="sign-in-heading" className={styles.heading}>
        {i18n("ja", "heading")}
      </h2>
      <p className={styles.lead}>{i18n("ja", "lead")}</p>
      <div className={styles.actions}>
        <Link href="/login" className={styles.primary} onClick={() => store.prepareSignIn()}>
          {i18n("ja", "login")}
        </Link>
        <Link href="/signup" className={styles.secondary} onClick={() => store.prepareSignIn()}>
          {i18n("ja", "signup")}
        </Link>
      </div>
      <button type="button" className={styles.close} onClick={() => store.dismissSignIn()}>
        {i18n("ja", "close")}
      </button>
    </div>
  );
}
