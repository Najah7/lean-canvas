"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { Suspense, useSyncExternalStore } from "react";
import { CanvasWorkspace } from "@/features/canvas/components/CanvasWorkspace";
import { useCanvasStore } from "./hooks/useCanvasStore";
import { CanvasNotFound } from "@/features/canvas/components/CanvasNotFound";
import { KindPrompt, SignInPrompt } from "./parts";
import { lacksKind } from "./source";
import { LOADING } from "./store";

const getServerSnapshot = () => LOADING;

function OpenedCanvas() {
  const store = useCanvasStore();
  const { status, canvas, saveStatus, signInNeeded } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );

  if (status === "missing") return <CanvasNotFound />;
  return (
    <>
      <CanvasWorkspace canvas={canvas} store={store} saveStatus={saveStatus} />
      {signInNeeded && <SignInPrompt store={store} />}
    </>
  );
}

// No store is made until a kind is chosen, as the kind of a canvas cannot be changed.
function CanvasByUrl() {
  if (!lacksKind(usePathname(), useSearchParams())) return <OpenedCanvas />;
  return (
    <>
      <CanvasWorkspace canvas={null} />
      <KindPrompt />
    </>
  );
}

export function CanvasEditor() {
  return (
    <Suspense fallback={<CanvasWorkspace canvas={null} />}>
      <CanvasByUrl />
    </Suspense>
  );
}
