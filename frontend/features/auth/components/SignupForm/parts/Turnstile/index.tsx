import { useCallback } from "react";
import { loadTurnstile, type TurnstileApi } from "./loadTurnstile";

type Props = {
  siteKey: string;
  /** Receives an empty string when there is no token that can be sent. Must be a stable reference. */
  onToken: (token: string) => void;
  /** Must be a stable reference. */
  onLoadError: () => void;
};

export function Turnstile({ siteKey, onToken, onLoadError }: Props) {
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
          if (!removed) onLoadError();
        },
      );
      return () => {
        removed = true;
        widget?.api.remove(widget.id);
        forget();
      };
    },
    [siteKey, onToken, onLoadError],
  );

  return <div ref={draw} />;
}
