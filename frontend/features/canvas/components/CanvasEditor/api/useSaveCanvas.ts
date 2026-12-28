import { useQueryClient } from "@tanstack/react-query";
import { toFailure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import type { CanvasPatch } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePatchCanvasesCanvasId } from "@/generated/orval/endpoints/canvas/canvas";
import type { SaveOptions } from "../store";

export function useSaveCanvas() {
  const client = useQueryClient();
  const mutation = { networkMode: "always", onSuccess: () => void refreshList(client) } as const;
  const { mutateAsync: save } = usePatchCanvasesCanvasId({ mutation });
  // Browsers limit the size of a kept alive body, so it is only used when the page may be closing.
  const { mutateAsync: saveOnLeave } = usePatchCanvasesCanvasId({ mutation, fetch: { keepalive: true } });

  return async (id: string, changes: CanvasPatch, { leaving }: SaveOptions): Promise<CanvasFailure | null> => {
    try {
      await (leaving ? saveOnLeave : save)({ canvasId: encodeURIComponent(id), data: changes });
      return null;
    } catch (error) {
      return toFailure(error);
    }
  };
}
