import { useQueryClient } from "@tanstack/react-query";
import { error2failure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import type { CanvasContent } from "@/features/canvas/models/canvas";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { usePostCanvases } from "@/generated/orval/endpoints/canvas/canvas";

export function useCopyCanvas() {
  const client = useQueryClient();
  const { mutateAsync } = usePostCanvases({ mutation: { networkMode: "always" } });

  return async (content: CanvasContent): Promise<{ id: string } | { failure: CanvasFailure }> => {
    try {
      const { data } = await mutateAsync({ data: content });
      void refreshList(client);
      return { id: data.id };
    } catch (error) {
      return { failure: error2failure(error) };
    }
  };
}
