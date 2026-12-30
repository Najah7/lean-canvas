import type { CanvasFailure } from "@/features/canvas/models/failure";

export const error2status = (error: unknown) => (error as { status?: number } | null)?.status;

export function error2failure(error: unknown): CanvasFailure {
  if (error2status(error) === 401) return "unauthorized";
  return error2status(error) === 429 ? "rateLimited" : "requestFailed";
}
