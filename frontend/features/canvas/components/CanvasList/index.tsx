"use client";

import { redirect } from "next/navigation";
import { useSyncExternalStore } from "react";
import { CanvasListItem } from "@/features/canvas/components/CanvasListItem";
import { NewCanvasPicker } from "@/features/canvas/components/NewCanvasPicker";
import { CanvasListLayout } from "@/features/canvas/layout/CanvasListLayout";
import { CanvasSection } from "@/features/canvas/layout/CanvasSection";
import { canvases2sections } from "@/features/canvas/models/canvasList";
import { useListCanvases } from "./api/useListCanvases";
import { useFocusReturn } from "./hooks/useFocusReturn";
import { useCanvasListStore } from "./hooks/useCanvasListStore";
import { i18n } from "@/i18n";
import { EmptyState, ListHeader, ListToolbar, LoadMore, UndoBar } from "./parts";
import { LOADING } from "./store";

const id2href = (id: string) => `/canvases/${encodeURIComponent(id)}`;
const getServerSnapshot = () => LOADING;

export function CanvasList() {
  const store = useCanvasListStore();
  const { view, search, appliedSearch, sort, deleted } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );
  const { canvases, now, failure: loadFailure, stale, nextPage } = useListCanvases({ search: appliedSearch, sort });
  const { listRef, returnFocusTo } = useFocusReturn(canvases);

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
        {loadFailure && <p role="alert">{i18n("canvas.list.requestFailed", "ja")}</p>}
        {canvases?.length === 0 && !stale && <EmptyState searched={appliedSearch !== ""} />}
        {canvases &&
          now &&
          canvases2sections(canvases, { view, sort, now }).map(({ group, canvases }) => (
            <CanvasSection key={group ?? "all"} view={view} group={group}>
              {canvases.map((canvas) => (
                <CanvasListItem
                  key={canvas.id}
                  canvas={canvas}
                  view={view}
                  now={now}
                  href={id2href(canvas.id)}
                  store={store}
                />
              ))}
            </CanvasSection>
          ))}
        {nextPage.available && <LoadMore loading={nextPage.loading} onLoad={nextPage.load} />}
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
