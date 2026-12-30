import type { CanvasFailure } from "@/features/canvas/models/failure";

export const statusOf = (error: unknown) => (error as { status?: number } | null)?.status;

export function toFailure(error: unknown): CanvasFailure {
  if (statusOf(error) === 401) return "unauthorized";
  return statusOf(error) === 429 ? "rateLimited" : "requestFailed";
}
