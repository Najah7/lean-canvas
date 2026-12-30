import { error2failure } from "@/features/canvas/api/failure";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { getMe } from "@/generated/orval/endpoints/auth/auth";

export function useCheckSignedIn() {
  return async (): Promise<CanvasFailure | null> => {
    try {
      await getMe();
      return null;
    } catch (error) {
      return error2failure(error);
    }
  };
}
