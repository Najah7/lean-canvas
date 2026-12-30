"use client";

import { redirect, useParams } from "next/navigation";
import { Suspense } from "react";
import { CanvasNotFound } from "@/features/canvas/components/CanvasNotFound";
import { CanvasHistory } from "@/features/canvas/components/CanvasHistory";
import { i18n } from "@/i18n";
import { useCopyCanvas } from "./api/useCopyCanvas";
import { useHistory } from "./api/useHistory";
import { useRevertCanvas } from "./api/useRevertCanvas";
import styles from "./index.module.css";

function HistoryOf({ canvasId }: { canvasId: string }) {
  const { history, failure, reload } = useHistory(canvasId);
  const operations = { revert: useRevertCanvas(canvasId), copy: useCopyCanvas() };

  if (failure === "unauthorized") redirect("/login");
  if (failure === "missing") return <CanvasNotFound />;

  return (
    <CanvasHistory backHref={`/canvases/${encodeURIComponent(canvasId)}`} history={history} operations={operations}>
      {failure ? (
        <>
          <p role="alert">{i18n("canvas.history.loadFailed", "ja")}</p>
          <button type="button" className={styles.retry} onClick={reload}>
            {i18n("canvas.history.retry", "ja")}
          </button>
        </>
      ) : (
        <p>{i18n("canvas.history.loading", "ja")}</p>
      )}
    </CanvasHistory>
  );
}

function HistoryByUrl() {
  const { id } = useParams<{ id: string }>();
  // Keyed, so that the state of one canvas is not carried over to another.
  return <HistoryOf key={id} canvasId={id} />;
}

export function SavedCanvasHistory() {
  return (
    <Suspense>
      <HistoryByUrl />
    </Suspense>
  );
}
