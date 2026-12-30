import { useQueryClient } from "@tanstack/react-query";
import { error2failure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import { canvas2content, type LeanCanvas } from "@/features/canvas/models/canvas";
import { usePostCanvases } from "@/generated/orval/endpoints/canvas/canvas";
import type { CreateResult } from "../store";

export function useCreateCanvas() {
  const client = useQueryClient();
  const mutation = { networkMode: "always", onSuccess: () => void refreshList(client) } as const;
  const { mutateAsync: create } = usePostCanvases({ mutation });

  return async (canvas: LeanCanvas): Promise<CreateResult> => {
    try {
      const { data } = await create({ data: canvas2content(canvas) });
      return { canvas: data };
    } catch (error) {
      return { failure: error2failure(error) };
    }
  };
}
