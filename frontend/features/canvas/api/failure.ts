import type { CanvasFailure } from "@/features/canvas/models/failure";

export const statusOf = (error: unknown) => (error as { status?: number }).status;

export function toFailure(error: unknown): CanvasFailure {
  return statusOf(error) === 401 ? "unauthorized" : "requestFailed";
}
