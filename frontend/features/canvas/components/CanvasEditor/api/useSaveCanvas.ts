import { useQueryClient } from "@tanstack/react-query";
import { toFailure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import { contentOf, type LeanCanvas } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePutCanvasesCanvasId } from "@/generated/orval/endpoints/canvas/canvas";
import type { SaveOptions } from "../store";

export function useSaveCanvas() {
  const client = useQueryClient();
  const mutation = { networkMode: "always", onSuccess: () => void refreshList(client) } as const;
  const { mutateAsync: save } = usePutCanvasesCanvasId({ mutation });
  // Browsers limit the size of a kept alive body, so it is only used when the page may be closing.
  const { mutateAsync: saveOnLeave } = usePutCanvasesCanvasId({ mutation, fetch: { keepalive: true } });

  return async (canvas: LeanCanvas, { leaving }: SaveOptions): Promise<CanvasFailure | null> => {
    try {
      await (leaving ? saveOnLeave : save)({ canvasId: encodeURIComponent(canvas.id), data: contentOf(canvas) });
      return null;
    } catch (error) {
      return toFailure(error);
    }
  };
}
