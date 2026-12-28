"use client";

import { Suspense, useSyncExternalStore } from "react";
import { LeanCanvas } from "@/features/canvas/components/LeanCanvas";
import { CanvasNotFound } from "./parts";
import { LOADING } from "./store";
import { useCanvasStore } from "./useCanvasStore";

const getServerSnapshot = () => LOADING;
const ignoreChange = () => {};

function OpenedCanvas() {
  const store = useCanvasStore();
  const { status, canvas } = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);

  if (status === "missing") return <CanvasNotFound />;
  return <LeanCanvas canvas={canvas} onChange={store.update} />;
}

export function CanvasEditor() {
  return (
    <Suspense fallback={<LeanCanvas canvas={null} onChange={ignoreChange} />}>
      <OpenedCanvas />
    </Suspense>
  );
}
