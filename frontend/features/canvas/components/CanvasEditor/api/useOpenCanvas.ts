import { error2status, error2failure } from "@/features/canvas/api/failure";
import { usePostCanvasesCanvasIdopen } from "@/generated/orval/endpoints/canvas/canvas";
import type { OpenResult } from "../store";

export function useOpenCanvas() {
  const { mutateAsync } = usePostCanvasesCanvasIdopen({ mutation: { networkMode: "always" } });

  return async (id: string): Promise<OpenResult> => {
    try {
      const { data } = await mutateAsync({ canvasId: encodeURIComponent(id) });
      return { canvas: data };
    } catch (error) {
      return { failure: error2status(error) === 404 ? "missing" : error2failure(error) };
    }
  };
}
