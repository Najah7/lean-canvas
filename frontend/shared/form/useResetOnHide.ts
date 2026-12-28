import { useLayoutEffect } from "react";

// Cache Components only hides a page that is left, so what was typed would otherwise stay in its form.
export function useResetOnHide(reset: () => void) {
  useLayoutEffect(() => () => reset(), [reset]);
}
