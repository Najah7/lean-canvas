import { error2failure } from "@/features/canvas/api/failure";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePostCanvasesCanvasIdunshare } from "@/generated/orval/endpoints/canvas/canvas";

export function useUnshareCanvas() {
  const { mutateAsync } = usePostCanvasesCanvasIdunshare({ mutation: { networkMode: "always" } });

  return async (id: string): Promise<CanvasFailure | null> => {
    try {
      await mutateAsync({ canvasId: encodeURIComponent(id) });
      return null;
    } catch (error) {
      return error2failure(error);
    }
  };
}
