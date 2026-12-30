import { error2status } from "@/features/canvas/api/failure";
import { useGetSharedCanvases } from "@/generated/orval/endpoints/canvas/canvas";

export function useSharedCanvas(canvasId: string, token: string) {
  const { data, error, refetch } = useGetSharedCanvases(
    { token },
    { query: { retry: (count, failed) => error2status(failed) !== 404 && count < 2 } },
  );
  const canvas = data?.data;
  // The token alone finds the canvas, so a link whose ID was altered is treated as broken.
  const missing = error2status(error) === 404 || (canvas !== undefined && canvas.id !== canvasId);

  return {
    canvas: missing ? null : (canvas ?? null),
    failure: missing ? ("missing" as const) : error && !canvas ? ("requestFailed" as const) : null,
    reload: () => void refetch(),
  };
}
