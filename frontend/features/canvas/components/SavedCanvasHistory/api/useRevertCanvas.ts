import { useQueryClient } from "@tanstack/react-query";
import { error2failure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePostCanvasesCanvasIdRevisionsRevisionIdrevert } from "@/generated/orval/endpoints/canvas/canvas";
import { refreshHistory } from "./refreshHistory";

export function useRevertCanvas(canvasId: string) {
  const client = useQueryClient();
  const { mutateAsync } = usePostCanvasesCanvasIdRevisionsRevisionIdrevert({ mutation: { networkMode: "always" } });

  return async (revisionId: string): Promise<CanvasFailure | null> => {
    try {
      await mutateAsync({ canvasId: encodeURIComponent(canvasId), revisionId: encodeURIComponent(revisionId) });
    } catch (error) {
      return error2failure(error);
    }
    await refreshHistory(client, canvasId);
    void refreshList(client);
    return null;
  };
}
