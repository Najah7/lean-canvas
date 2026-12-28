"use client";

import { redirect } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CanvasListItem } from "@/features/canvas/components/CanvasListItem";
import { NewCanvasPicker } from "@/features/canvas/components/NewCanvasPicker";
import { CanvasListLayout } from "@/features/canvas/layout/CanvasListLayout";
import { CanvasSection } from "@/features/canvas/layout/CanvasSection";
import { queryCanvases, toSections } from "@/features/canvas/models/canvasList";
import { useListCanvases } from "./api/useListCanvases";
import { useFocusReturn } from "./hooks/useFocusReturn";
import { useCanvasListStore } from "./hooks/useCanvasListStore";
import { i18n } from "./i18n";
import { EmptyState, ListHeader, ListToolbar, UndoBar } from "./parts";
import { LOADING } from "./store";

const openSaved = (id: string) => `/canvas?id=${encodeURIComponent(id)}`;
const getServerSnapshot = () => LOADING;

export function CanvasList() {
  const { canvases, now, failure: loadFailure } = useListCanvases();
  const store = useCanvasListStore();
  const { view, search, sort, deleted } = useSyncExternalStore(store.subscribe, store.getSnapshot, getServerSnapshot);
  const { listRef, returnFocusTo } = useFocusReturn(canvases);

  const visible = canvases && queryCanvases(canvases, { search, sort });

  if (loadFailure === "unauthorized") redirect("/login");

  return (
    <CanvasListLayout
      header={
        <ListHeader
          search={search}
          onSearchChange={store.setSearch}
          onMenuOpen={store.dismissUndo}
        />
      }
      picker={<NewCanvasPicker />}
      toolbar={
        <ListToolbar
          sort={sort}
          onSortChange={store.setSort}
          view={view}
          onViewChange={store.setView}
        />
      }
    >
      <div ref={listRef}>
        {loadFailure && <p role="alert">{i18n("ja", "requestFailed")}</p>}
        {canvases && visible && now && visible.length === 0 && <EmptyState hasCanvases={canvases.length > 0} />}
        {visible &&
          now &&
          toSections(visible, { view, sort, now }).map(({ group, canvases }) => (
            <CanvasSection key={group ?? "all"} view={view} group={group}>
              {canvases.map((canvas) => (
                <CanvasListItem
                  key={canvas.id}
                  canvas={canvas}
                  view={view}
                  now={now}
                  href={openSaved(canvas.id)}
                  store={store}
                />
              ))}
            </CanvasSection>
          ))}
        <UndoBar
          id={deleted?.id ?? null}
          name={deleted?.displayName ?? ""}
          store={store}
          returnFocusTo={returnFocusTo}
        />
      </div>
    </CanvasListLayout>
  );
}
