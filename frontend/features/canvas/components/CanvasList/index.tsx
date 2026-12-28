"use client";

import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore } from "react";
import type { ItemActions } from "@/features/canvas/components/CanvasItemMenu";
import { i18n as canvasI18n } from "@/features/canvas/i18n";
import type { LeanCanvas } from "@/features/canvas/models/canvas";
import {
  dateKind,
  displayTitle,
  groupByDate,
  queryCanvases,
  type AuthorFilter,
  type ListItem,
  type SortKey,
} from "@/features/canvas/models/canvasList";
import { localCanvasRepository, type CanvasRepository } from "@/features/canvas/storage/repository";
import { Footer } from "@/shared/components";
import { toast } from "@/shared/notification/toast";
import { i18n } from "./i18n";
import styles from "./index.module.css";
import { CanvasCards, CanvasRows, EmptyState, ListHeader, ListToolbar, NewCanvasPicker, UndoBar } from "./parts";
import { createListStore, LOADING } from "./store";
import type { ViewStorage } from "./viewStorage";

type Props = {
  repository?: CanvasRepository;
  viewStorage?: ViewStorage;
  getOpenHref?: (id: string) => string;
};

const openSaved = (id: string) => `/canvas?id=${encodeURIComponent(id)}`;
const getServerSnapshot = () => LOADING;

export function CanvasList({
  repository = localCanvasRepository,
  viewStorage,
  getOpenHref = openSaved,
}: Props) {
  const [store] = useState(() =>
    createListStore({ repository, viewStorage, onError: () => toast.error(i18n("ja", "saveFailed")) }),
  );
  const { canvases, now, displayName, view, deleted } = useSyncExternalStore(
    store.subscribe,
    store.getSnapshot,
    getServerSnapshot,
  );
  const [search, setSearch] = useState("");
  const [author, setAuthor] = useState<AuthorFilter>("all");
  const [sort, setSort] = useState<SortKey>("opened");
  const [renamingId, setRenamingId] = useState<string | null>(null);
  // An object, so that asking for the same canvas twice still runs the effect.
  const [focusRequest, setFocusRequest] = useState<{ id: string } | null>(null);
  const listRef = useRef<HTMLDivElement>(null);

  // Hidden pages stay mounted, so renaming is dropped rather than resumed on return.
  useLayoutEffect(
    () => () => {
      setRenamingId(null);
      setFocusRequest(null);
    },
    [],
  );

  // Waits for the render, because the trigger may have just appeared or moved.
  useEffect(() => {
    if (!focusRequest) return;
    const triggers = listRef.current?.querySelectorAll<HTMLElement>("[data-menu-key]") ?? [];
    Array.from(triggers)
      .find((trigger) => trigger.dataset.menuKey === focusRequest.id)
      ?.focus();
  }, [focusRequest]);

  const actions: ItemActions = {
    onMenuOpen: store.dismissUndo,
    onRename: setRenamingId,
    onRenameEnd: async (id, title, byKeyboard) => {
      setRenamingId(null);
      const current = canvases?.find((canvas) => canvas.id === id);
      if (title !== null && title.trim() !== current?.title.trim()) await store.rename(id, title);
      if (byKeyboard) setFocusRequest({ id });
    },
    onShare: () => toast.info(i18n("ja", "preparing")),
    onDelete: store.remove,
  };

  const visible = canvases && queryCanvases(canvases, { search, author, sort, untitled: canvasI18n("ja", "untitled") });

  function toItem(canvas: LeanCanvas, today: Date): ListItem {
    const openedAt = new Date(canvas.lastOpenedAt);
    const kind = dateKind(canvas.lastOpenedAt, today);
    const { isMe, name: owner } = canvas.owner;
    let date: string = view === "row" ? i18n("ja", "rowDate")(openedAt, kind) : i18n("ja", "cardDate")(openedAt, kind);
    if (view === "picture" && !isMe) date = i18n("ja", "sharedCardDate")(owner, date);
    return {
      canvas,
      name: displayTitle(canvas, canvasI18n("ja", "untitled")),
      href: getOpenHref(canvas.id),
      author: isMe ? i18n("ja", "me") : owner,
      date,
    };
  }

  function renderList() {
    if (!canvases || !visible || !now) return null;
    if (visible.length === 0) return <EmptyState hasCanvases={canvases.length > 0} />;

    const listProps = { renamingId, untitled: canvasI18n("ja", "untitled"), actions };
    if (view === "picture") {
      return <CanvasCards items={visible.map((canvas) => toItem(canvas, now))} {...listProps} />;
    }
    const sections =
      sort === "opened"
        ? groupByDate(visible, now).map(({ group, canvases }) => ({
            heading: i18n("ja", "groups")[group],
            items: canvases.map((canvas) => toItem(canvas, now)),
          }))
        : [{ heading: null, items: visible.map((canvas) => toItem(canvas, now)) }];
    return <CanvasRows sections={sections} {...listProps} />;
  }

  // Any further operation gives up the chance to undo.
  function operate<T>(change: (value: T) => void) {
    return (value: T) => {
      store.dismissUndo();
      change(value);
    };
  }

  return (
    <div className={styles.page}>
      <ListHeader
        search={search}
        onSearchChange={operate(setSearch)}
        displayName={displayName}
        onMenuOpen={store.dismissUndo}
      />
      <main>
        <NewCanvasPicker />
        <section className={styles.recent}>
          <div className={styles.bar}>
            <h1 className={styles.heading}>{i18n("ja", "heading")}</h1>
            <ListToolbar
              author={author}
              onAuthorChange={operate(setAuthor)}
              sort={sort}
              onSortChange={operate(setSort)}
              view={view}
              onViewChange={store.setView}
            />
          </div>
          <div ref={listRef}>
            {renderList()}
            <UndoBar
              id={deleted?.id ?? null}
              name={deleted ? displayTitle(deleted, canvasI18n("ja", "untitled")) : ""}
              onUndo={async () => {
                const id = deleted?.id;
                if (id && (await store.undo())) setFocusRequest({ id });
              }}
            />
          </div>
        </section>
      </main>
      <Footer />
    </div>
  );
}
