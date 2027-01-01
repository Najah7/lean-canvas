import { useCallback } from "react";
import { i18n } from "@/i18n";
import { toast } from "@/shared/notification/toast";
import { TURNSTILE_SITE_KEY } from "@/features/auth/data/turnstile";
import { loadTurnstile, type TurnstileApi } from "./loadTurnstile";

type Props = {
  /** Receives an empty string when there is no token that can be sent. Must be a stable reference. */
  onToken: (token: string) => void;
};

export function Turnstile({ onToken }: Props) {
  return TURNSTILE_SITE_KEY ? <Widget siteKey={TURNSTILE_SITE_KEY} onToken={onToken} /> : null;
}

function Widget({ siteKey, onToken }: Props & { siteKey: string }) {
  // A ref rather than an effect, because the widget lives as long as the element it is drawn in.
  const draw = useCallback(
    (container: HTMLDivElement) => {
      let removed = false;
      let widget: { api: TurnstileApi; id: string } | undefined;
      const forget = () => onToken("");
      loadTurnstile().then(
        (api) => {
          if (removed) return;
          const id = api.render(container, {
            sitekey: siteKey,
            size: "flexible",
            callback: onToken,
            "expired-callback": forget,
            "error-callback": forget,
          });
          widget = { api, id };
        },
        () => {
          if (!removed) toast.error(i18n("auth.humanCheck.loadError", "ja"));
        },
      );
      return () => {
        removed = true;
        widget?.api.remove(widget.id);
        forget();
      };
    },
    [siteKey, onToken],
  );

  return <div ref={draw} />;
}
