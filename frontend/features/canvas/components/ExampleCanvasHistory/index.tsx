"use client";

import { useState, useSyncExternalStore } from "react";
import { CanvasHistory } from "@/features/canvas/components/CanvasHistory";
import { createExampleHistory } from "./exampleHistory";

const getServerSnapshot = () => null;

export function ExampleCanvasHistory() {
  const [example] = useState(() => createExampleHistory());
  const history = useSyncExternalStore(example.subscribe, example.getSnapshot, getServerSnapshot);

  return <CanvasHistory backHref="/canvases/example/1" history={history} operations={example} />;
}
