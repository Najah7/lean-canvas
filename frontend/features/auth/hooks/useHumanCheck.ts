import { useState } from "react";
import { TURNSTILE_SITE_KEY } from "@/features/auth/data/turnstile";
import { i18n } from "@/i18n";
import { toast } from "@/shared/notification/toast";

// Pairs with <Turnstile key={widgetKey} onToken={setToken} />.
export function useHumanCheck() {
  const [token, setToken] = useState("");
  // A token works once, so a failed request needs a new widget.
  const [widgetKey, setWidgetKey] = useState(0);
  const renew = () => setWidgetKey((previous) => previous + 1);

  const withToken =
    <Values>(send: (values: Values, token: string) => Promise<unknown>) =>
    (values: Values) => {
      if (TURNSTILE_SITE_KEY && !token) {
        toast.info(i18n("auth.humanCheck.checking", "ja"));
        // Rejected, so that the form can be submitted again.
        return Promise.reject(new Error("no Turnstile token yet"));
      }
      return send(values, token);
    };

  return { widgetKey, setToken, renew, withToken };
}
