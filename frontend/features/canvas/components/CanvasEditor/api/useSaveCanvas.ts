import { useQueryClient } from "@tanstack/react-query";
import { error2failure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import type { CanvasPatch } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePatchCanvasesCanvasId } from "@/generated/orval/endpoints/canvas/canvas";

export function useSaveCanvas() {
  const client = useQueryClient();
  const mutation = { networkMode: "always", onSuccess: () => void refreshList(client) } as const;
  const { mutateAsync: save } = usePatchCanvasesCanvasId({ mutation });

  return async (id: string, changes: CanvasPatch): Promise<CanvasFailure | null> => {
    try {
      await save({ canvasId: encodeURIComponent(id), data: changes });
      return null;
    } catch (error) {
      return error2failure(error);
    }
  };
}
