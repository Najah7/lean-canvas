"use client";

import { useParams, useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { CanvasEditor } from "@/features/canvas/components/CanvasEditor";
import { ReadOnlyCanvas } from "@/features/canvas/components/ReadOnlyCanvas";
import { Header } from "@/shared/components";

function CanvasByUrl() {
  const { id } = useParams<{ id: string }>();
  const token = useSearchParams().get("token");

  return token === null ? <CanvasEditor /> : <ReadOnlyCanvas canvasId={id} token={token} />;
}

export function CanvasScreen() {
  // Which screen it is shows only in the browser, so the fallback must not look like either one.
  return (
    <Suspense fallback={<Header />}>
      <CanvasByUrl />
    </Suspense>
  );
}
