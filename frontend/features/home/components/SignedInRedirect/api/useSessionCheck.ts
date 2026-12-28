import { useEffect, useEffectEvent } from "react";
import { getMe } from "@/generated/orval/endpoints/auth/auth";

/** Asks the backend every time the screen is shown, because a cached answer could outlive the session. */
export function useSessionCheck(onSignedIn: () => void) {
  const report = useEffectEvent(onSignedIn);

  useEffect(() => {
    let active = true;
    getMe().then(
      () => active && report(),
      // Signed out and unreachable both leave the visitor where they are.
      () => {},
    );
    return () => {
      active = false;
    };
  }, []);
}
