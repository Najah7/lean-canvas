import { useQueryClient } from "@tanstack/react-query";
import { error2failure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { useDeleteCanvasesCanvasId } from "@/generated/orval/endpoints/canvas/canvas";

export function useDeleteCanvas() {
  const client = useQueryClient();
  const { mutateAsync } = useDeleteCanvasesCanvasId();

  return async (id: string): Promise<CanvasFailure | null> => {
    let failure: CanvasFailure | null = null;
    try {
      await mutateAsync({ canvasId: encodeURIComponent(id) });
    } catch (error) {
      failure = error2failure(error);
    }
    await refreshList(client);
    return failure;
  };
}
