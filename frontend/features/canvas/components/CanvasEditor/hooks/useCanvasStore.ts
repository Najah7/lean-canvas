import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { confirm } from "@/shared/confirm";
import { useCheckSignedIn } from "../api/useCheckSignedIn";
import { useCreateCanvas } from "../api/useCreateCanvas";
import { useOpenCanvas } from "../api/useOpenCanvas";
import { useSaveCanvas } from "../api/useSaveCanvas";
import { useShareCanvas } from "../api/useShareCanvas";
import { useUnshareCanvas } from "../api/useUnshareCanvas";
import { isSameSource, parseSource, type CanvasSource } from "../source";
import { createCanvasStore, type CanvasStore, type EditorOperations } from "../store";

type Session = { source: CanvasSource; store: CanvasStore };

type Moves = Pick<Parameters<typeof createCanvasStore>[0], "onUnauthorized" | "confirm" | "navigate">;

function start(source: CanvasSource, operations: EditorOperations, moves: Moves): Session {
  const onCreate = (id: string) => window.history.replaceState(null, "", `/canvases/${id}`);
  const store = createCanvasStore({ source, operations, onCreate, ...moves });
  return { source, store };
}

export function useCanvasStore(): CanvasStore {
  const source = parseSource(usePathname(), useSearchParams());
  const router = useRouter();
  const operations: EditorOperations = {
    checkSignedIn: useCheckSignedIn(),
    open: useOpenCanvas(),
    create: useCreateCanvas(),
    save: useSaveCanvas(),
    share: useShareCanvas(),
    unshare: useUnshareCanvas(),
  };
  const moves: Moves = {
    confirm,
    onUnauthorized: () => router.replace("/login"),
    navigate: (path) => router.push(path),
  };
  // A store keeps the operations it was made with: they must stay valid for its lifetime.
  const [session, setSession] = useState(() => start(source, operations, moves));
  if (isSameSource(session.source, source)) return session.store;

  // The URL changes to the new id while the user is typing; replacing the store then would lose input.
  const isOwnId = source.kind === "saved" && source.id === session.store.getSavedId();
  const next = isOwnId ? { source, store: session.store } : start(source, operations, moves);
  setSession(next);
  return next.store;
}
