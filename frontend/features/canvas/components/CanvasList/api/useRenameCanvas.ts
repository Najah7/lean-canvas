import { useQueryClient } from "@tanstack/react-query";
import { statusOf, toFailure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import { contentOf } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { getCanvasesCanvasId, usePutCanvasesCanvasId } from "@/generated/orval/endpoints/canvas/canvas";

export function useRenameCanvas() {
  const client = useQueryClient();
  const { mutateAsync } = usePutCanvasesCanvasId();

  return async (id: string, title: string): Promise<CanvasFailure | null> => {
    const canvasId = encodeURIComponent(id);
    let failure: CanvasFailure | null = null;
    try {
      // Read again so that content written in another tab is not overwritten.
      const { data } = await getCanvasesCanvasId(canvasId);
      await mutateAsync({ canvasId, data: contentOf({ ...data, title }) });
    } catch (error) {
      // A canvas that was deleted elsewhere only has to disappear from the list.
      if (statusOf(error) !== 404) failure = toFailure(error);
    }
    await refreshList(client);
    return failure;
  };
}
