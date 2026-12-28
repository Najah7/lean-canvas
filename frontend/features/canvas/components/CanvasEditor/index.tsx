"use client";

import { Suspense, useSyncExternalStore } from "react";
import { LeanCanvas } from "@/features/canvas/components/LeanCanvas";
import { useCanvasStore } from "./hooks/useCanvasStore";
import { CanvasNotFound } from "./parts";
import { LOADING } from "./store";

const getServerSnapshot = () => LOADING;
const ignoreChange = () => {};

function OpenedCanvas() {
  const store = useCanvasStore();
  const { status, canvas, saveStatus } = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);

  if (status === "missing") return <CanvasNotFound />;
  return <LeanCanvas canvas={canvas} onChange={store.update} save={{ status: saveStatus, onSave: store.save }} />;
}

export function CanvasEditor() {
  return (
    <Suspense fallback={<LeanCanvas canvas={null} onChange={ignoreChange} />}>
      <OpenedCanvas />
    </Suspense>
  );
}
