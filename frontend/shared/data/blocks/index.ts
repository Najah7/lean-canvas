import type { BlockDefinition, CanvasKind } from "@/shared/models/block";
import { BUSINESS_BLOCKS } from "./business";
import { LEAN_BLOCKS } from "./lean";

export const BLOCKS: Record<CanvasKind, readonly BlockDefinition[]> = { lean: LEAN_BLOCKS, business: BUSINESS_BLOCKS };
