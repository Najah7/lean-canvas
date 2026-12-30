import { useQueryClient } from "@tanstack/react-query";
import { error2status, error2failure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePatchCanvasesCanvasId } from "@/generated/orval/endpoints/canvas/canvas";

export function useRenameCanvas() {
  const client = useQueryClient();
  const { mutateAsync } = usePatchCanvasesCanvasId();

  return async (id: string, title: string): Promise<CanvasFailure | null> => {
    let failure: CanvasFailure | null = null;
    try {
      await mutateAsync({ canvasId: encodeURIComponent(id), data: { title } });
    } catch (error) {
      // A canvas that was deleted elsewhere only has to disappear from the list.
      if (error2status(error) !== 404) failure = error2failure(error);
    }
    await refreshList(client);
    return failure;
  };
}
