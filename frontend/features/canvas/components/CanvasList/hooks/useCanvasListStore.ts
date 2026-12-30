import { useRouter } from "next/navigation";
import { useState } from "react";
import type { CanvasFailure } from "@/features/canvas/models/failure";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { toast } from "@/shared/notification/toast";
import { useDeleteCanvas } from "../api/useDeleteCanvas";
import { useRenameCanvas } from "../api/useRenameCanvas";
import { useRestoreCanvas } from "../api/useRestoreCanvas";
import { i18n } from "@/i18n";
import { createCanvasListStore } from "../store";

export function useCanvasListStore() {
  const router = useRouter();
  const operations = { rename: useRenameCanvas(), remove: useDeleteCanvas(), restore: useRestoreCanvas() };
  const onFailure = (failure: CanvasFailure) => {
    if (failure === "unauthorized") router.replace("/login");
    else if (failure === "rateLimited") showRateLimited();
    else toast.error(i18n("canvas.list.requestFailed", "ja"));
  };
  // A store keeps the operations it was made with: they must stay valid for its lifetime.
  const [store] = useState(() => createCanvasListStore({ operations, onFailure }));
  return store;
}
