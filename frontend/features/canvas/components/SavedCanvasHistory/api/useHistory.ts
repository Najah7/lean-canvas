import { error2status, error2failure } from "@/features/canvas/api/failure";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import type { CurrentCanvas, Revision } from "@/features/canvas/models/revision";
import { useGetCanvasesCanvasId, useGetCanvasesCanvasIdRevisions } from "@/generated/orval/endpoints/canvas/canvas";
import type { RevisionListItemResponse } from "@/generated/orval/model";

// A revision has no kind of its own, because the kind of a canvas never changes.
function response2revision(
  canvasId: string,
  kind: CurrentCanvas["kind"],
  { id, createdAt, restoredFrom, title, frame, blocks }: RevisionListItemResponse,
): Revision {
  return { id, canvasId, createdAt, restoredFrom, content: { title, kind, frame, blocks } };
}

export function useHistory(canvasId: string) {
  // Read again on every visit, because the canvas was most likely saved just before.
  const options = { query: { retry: false, refetchOnMount: "always" } } as const;
  const canvas = useGetCanvasesCanvasId(encodeURIComponent(canvasId), options);
  const revisions = useGetCanvasesCanvasIdRevisions(encodeURIComponent(canvasId), options);
  const error = canvas.error ?? revisions.error;

  const history: { canvas: CurrentCanvas; revisions: Revision[]; now: Date } | null =
    canvas.data && revisions.data
      ? {
          canvas: canvas.data.data,
          revisions: revisions.data.data.revisions.map((revision) =>
            response2revision(canvasId, canvas.data.data.kind, revision),
          ),
          now: new Date(revisions.dataUpdatedAt),
        }
      : null;

  let failure: CanvasFailure | "missing" | null = null;
  if (error) failure = error2status(error) === 404 ? "missing" : error2failure(error);

  return {
    history,
    failure,
    reload: () => {
      void canvas.refetch();
      void revisions.refetch();
    },
  };
}
