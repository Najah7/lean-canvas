import { useQueryClient } from "@tanstack/react-query";
import { toFailure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import { contentOf, type LeanCanvas } from "@/features/canvas/models/canvas";
import { usePostCanvases } from "@/generated/orval/endpoints/canvas/canvas";
import type { CreateResult } from "../store";

export function useCreateCanvas() {
  const client = useQueryClient();
  const mutation = { networkMode: "always", onSuccess: () => void refreshList(client) } as const;
  const { mutateAsync: create } = usePostCanvases({ mutation });

  return async (canvas: LeanCanvas): Promise<CreateResult> => {
    try {
      const { data } = await create({ data: contentOf(canvas) });
      return { canvas: data };
    } catch (error) {
      return { failure: toFailure(error) };
    }
  };
}
