import type { QueryClient } from "@tanstack/react-query";
import { getGetCanvasesQueryKey } from "@/generated/orval/endpoints/canvas/canvas";

export async function refreshList(client: QueryClient) {
  const queryKey = getGetCanvasesQueryKey();
  // A first load that is still running would be reused, although it may have read the old content.
  await client.cancelQueries({ queryKey });
  await client.invalidateQueries({ queryKey });
}
