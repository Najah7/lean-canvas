import { error2failure } from "@/features/canvas/api/failure";
import { usePostCanvasesCanvasIdshare } from "@/generated/orval/endpoints/canvas/canvas";
import type { ShareResult } from "../store";

export function useShareCanvas() {
  const { mutateAsync } = usePostCanvasesCanvasIdshare({ mutation: { networkMode: "always" } });

  return async (id: string): Promise<ShareResult> => {
    try {
      const { data } = await mutateAsync({ canvasId: encodeURIComponent(id) });
      return { shareToken: data.shareToken };
    } catch (error) {
      return { failure: error2failure(error) };
    }
  };
}
