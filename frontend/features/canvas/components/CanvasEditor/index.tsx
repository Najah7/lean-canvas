"use client";

import { Suspense, useSyncExternalStore } from "react";
import { LeanCanvas } from "@/features/canvas/components/LeanCanvas";
import { useCanvasStore } from "./hooks/useCanvasStore";
import { CanvasNotFound } from "@/features/canvas/components/CanvasNotFound";
import { SignInPrompt } from "./parts";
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
      <LeanCanvas canvas={canvas} store={store} saveStatus={saveStatus} />
      {signInNeeded && <SignInPrompt store={store} />}
    </>
  );
}

export function CanvasEditor() {
  return (
    <Suspense fallback={<LeanCanvas canvas={null} />}>
      <OpenedCanvas />
    </Suspense>
  );
}
