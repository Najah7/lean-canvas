import { toFailure } from "@/features/canvas/api/failure";
import { i18n as canvasI18n } from "@/features/canvas/i18n";
import { toListed } from "@/features/canvas/models/canvasList";
import { useGetCanvases } from "@/generated/orval/endpoints/canvas/canvas";

export function useListCanvases() {
  const { data, dataUpdatedAt, error } = useGetCanvases({ query: { retry: false } });

  return {
    /** Null while loading, and when it could not be read. */
    canvases: data?.data.canvases.map((canvas) => toListed(canvas, canvasI18n("ja", "untitled"))) ?? null,
    /** When the list was read, which is null on the server. */
    now: data ? new Date(dataUpdatedAt) : null,
    failure: error ? toFailure(error) : null,
  };
}
