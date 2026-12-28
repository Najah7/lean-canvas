import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { isSameSource, parseSource, type CanvasSource } from "./source";
import { createCanvasStore, type CanvasStore } from "./store";

type Session = { source: CanvasSource; store: CanvasStore };

function start(source: CanvasSource): Session {
  const onCreate = (id: string) => window.history.replaceState(null, "", `/canvas?id=${id}`);
  return { source, store: createCanvasStore({ source, onCreate }) };
}

export function useCanvasStore(): CanvasStore {
  const source = parseSource(useSearchParams());
  const [session, setSession] = useState(() => start(source));
  if (isSameSource(session.source, source)) return session.store;

  // The URL changes to the new id while the user is typing; replacing the store then would lose input.
  const isOwnId = source.kind === "saved" && source.id === session.store.getSavedId();
  const next = isOwnId ? { source, store: session.store } : start(source);
  setSession(next);
  return next.store;
}
