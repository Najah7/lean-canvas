import type { QueryClient } from "@tanstack/react-query";
import {
  getGetCanvasesCanvasIdQueryKey,
  getGetCanvasesCanvasIdRevisionsQueryKey,
} from "@/generated/orval/endpoints/canvas/canvas";

export async function refreshHistory(client: QueryClient, canvasId: string) {
  const id = encodeURIComponent(canvasId);
  await Promise.all(
    [getGetCanvasesCanvasIdQueryKey(id), getGetCanvasesCanvasIdRevisionsQueryKey(id)].map((queryKey) =>
      client.refetchQueries({ queryKey }),
    ),
  );
}
