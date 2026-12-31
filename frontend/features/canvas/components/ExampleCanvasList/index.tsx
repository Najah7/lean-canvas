"use client";

import { useState, useSyncExternalStore } from "react";
import { CanvasListItem } from "@/features/canvas/components/CanvasListItem";
import { NewCanvasPicker } from "@/features/canvas/components/NewCanvasPicker";
import { ViewToggle } from "@/features/canvas/components/ViewToggle";
import { i18n } from "@/i18n";
import { CanvasListLayout } from "@/features/canvas/layout/CanvasListLayout";
import { CanvasSection } from "@/features/canvas/layout/CanvasSection";
import {
  canvas2listed,
  canvases2sections,
  type ListedCanvas,
  type ListView,
} from "@/features/canvas/models/canvasList";
import { Header } from "@/shared/components";
import { EXAMPLE_ENTRIES } from "./data";
import { entry2canvas } from "./models";

const EXAMPLE_HREF = "/canvases/example/1";
const neverChanges = () => () => {};
const getServerSnapshot = () => null;

// The dates depend on the device's today, so they are built in the browser.
function createSnapshot() {
  let snapshot: { canvases: ListedCanvas[]; now: Date } | null = null;
  return () =>
    (snapshot ??= {
      canvases: EXAMPLE_ENTRIES.map((entry, index) =>
        canvas2listed(entry2canvas(entry, index), i18n("canvas.untitled", "ja")),
      ),
      now: new Date(),
    });
}

export function ExampleCanvasList() {
  const [getSnapshot] = useState(createSnapshot);
  const example = useSyncExternalStore(neverChanges, getSnapshot, getServerSnapshot);
  // Not remembered, so that trying out the example does not change the real list.
  const [view, setView] = useState<ListView>("picture");

  return (
    <CanvasListLayout
      header={<Header />}
      picker={<NewCanvasPicker />}
      toolbar={<ViewToggle view={view} onViewChange={setView} />}
    >
      {example &&
        canvases2sections(example.canvases, { view, sort: "opened", now: example.now }).map(({ group, canvases }) => (
          <CanvasSection key={group ?? "all"} view={view} group={group}>
            {canvases.map((canvas) => (
              <CanvasListItem key={canvas.id} canvas={canvas} view={view} now={example.now} href={EXAMPLE_HREF} />
            ))}
          </CanvasSection>
        ))}
    </CanvasListLayout>
  );
}
