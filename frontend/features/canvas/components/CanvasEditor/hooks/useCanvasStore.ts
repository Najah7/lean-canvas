import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { useCheckSignedIn } from "../api/useCheckSignedIn";
import { useCreateCanvas } from "../api/useCreateCanvas";
import { useOpenCanvas } from "../api/useOpenCanvas";
import { useSaveCanvas } from "../api/useSaveCanvas";
import { isSameSource, parseSource, type CanvasSource } from "../source";
import { createCanvasStore, type CanvasStore, type EditorOperations } from "../store";

type Session = { source: CanvasSource; store: CanvasStore };

function start(source: CanvasSource, operations: EditorOperations, onUnauthorized: () => void): Session {
  const onCreate = (id: string) => window.history.replaceState(null, "", `/canvas?id=${id}`);
  const store = createCanvasStore({ source, operations, onCreate, onUnauthorized });
  return { source, store };
}

export function useCanvasStore(): CanvasStore {
  const source = parseSource(useSearchParams());
  const router = useRouter();
  const operations: EditorOperations = {
    checkSignedIn: useCheckSignedIn(),
    open: useOpenCanvas(),
    create: useCreateCanvas(),
    save: useSaveCanvas(),
  };
  const toLogin = () => router.replace("/login");
  // A store keeps the operations it was made with: they must stay valid for its lifetime.
  const [session, setSession] = useState(() => start(source, operations, toLogin));
  if (isSameSource(session.source, source)) return session.store;

  // The URL changes to the new id while the user is typing; replacing the store then would lose input.
  const isOwnId = source.kind === "saved" && source.id === session.store.getSavedId();
  const next = isOwnId ? { source, store: session.store } : start(source, operations, toLogin);
  setSession(next);
  return next.store;
}
