import { useEffect, useLayoutEffect, useRef, useState } from "react";

export function useFocusReturn(canvases: readonly unknown[] | null) {
  // An object, so that asking for the same canvas twice still runs the effect.
  const [request, setRequest] = useState<{ id: string } | null>(null);
  const focused = useRef<{ id: string } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Hidden pages stay mounted, so a pending request is dropped rather than resumed on return.
  useLayoutEffect(() => () => setRequest(null), []);

  // Waits for the render, because the trigger may have just appeared or moved.
  useEffect(() => {
    if (!request || focused.current === request) return;
    const triggers = listRef.current?.querySelectorAll<HTMLElement>("[data-menu-key]") ?? [];
    const trigger = Array.from(triggers).find((item) => item.dataset.menuKey === request.id);
    // The canvas may only appear with the next list.
    if (!trigger) return;
    trigger.focus();
    focused.current = request;
  }, [request, canvases]);

  return { listRef, returnFocusTo: (id: string | null) => setRequest(id === null ? null : { id }) };
}
