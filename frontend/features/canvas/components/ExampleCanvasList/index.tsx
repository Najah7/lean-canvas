"use client";

import { useState, useSyncExternalStore } from "react";
import { CanvasListItem } from "@/features/canvas/components/CanvasListItem";
import { NewCanvasPicker } from "@/features/canvas/components/NewCanvasPicker";
import { ViewToggle } from "@/features/canvas/components/ViewToggle";
import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { CanvasListLayout } from "@/features/canvas/layout/CanvasListLayout";
import { CanvasSection } from "@/features/canvas/layout/CanvasSection";
import { queryCanvases, toListed, toSections, type ListedCanvas, type ListView } from "@/features/canvas/models/canvasList";
import { Header } from "@/shared/components";
import { EXAMPLE_ENTRIES } from "./data";
import { toCanvas } from "./models";

const EXAMPLE_HREF = "/canvas/example";
const neverChanges = () => () => {};
const getServerSnapshot = () => null;

// The dates depend on the device's today, so they are built in the browser.
function createSnapshot() {
  let snapshot: { canvases: ListedCanvas[]; now: Date } | null = null;
  return () =>
    (snapshot ??= {
      canvases: queryCanvases(
        EXAMPLE_ENTRIES.map((entry, index) => toListed(toCanvas(entry, index), canvasI18n("ja", "untitled"))),
        { search: "", sort: "opened" },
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
        toSections(example.canvases, { view, sort: "opened", now: example.now }).map(({ group, canvases }) => (
          <CanvasSection key={group ?? "all"} view={view} group={group}>
            {canvases.map((canvas) => (
              <CanvasListItem key={canvas.id} canvas={canvas} view={view} now={example.now} href={EXAMPLE_HREF} />
            ))}
          </CanvasSection>
        ))}
    </CanvasListLayout>
  );
}
