import { useQueryClient } from "@tanstack/react-query";
import { toFailure } from "@/features/canvas/api/failure";
import { refreshList } from "@/features/canvas/api/refreshList";
import { contentOf, type LeanCanvas } from "@/features/canvas/models/canvas";
import { usePostCanvases } from "@/generated/orval/endpoints/canvas/canvas";
import type { CreateResult, SaveOptions } from "../store";

export function useCreateCanvas() {
  const client = useQueryClient();
  const mutation = { networkMode: "always", onSuccess: () => void refreshList(client) } as const;
  const { mutateAsync: create } = usePostCanvases({ mutation });
  // Browsers limit the size of a kept alive body, so it is only used when the page may be closing.
  const { mutateAsync: createOnLeave } = usePostCanvases({ mutation, fetch: { keepalive: true } });

  return async (canvas: LeanCanvas, { leaving }: SaveOptions): Promise<CreateResult> => {
    try {
      const { data } = await (leaving ? createOnLeave : create)({ data: contentOf(canvas) });
      return { canvas: data };
    } catch (error) {
      return { failure: toFailure(error) };
    }
  };
}
