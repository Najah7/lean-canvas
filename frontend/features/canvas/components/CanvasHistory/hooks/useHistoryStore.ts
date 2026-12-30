import { useRouter } from "next/navigation";
import { useState } from "react";
import { confirm } from "@/shared/confirm";
import { toast } from "@/shared/notification/toast";
import { showRateLimited } from "@/shared/rateLimit/showRateLimited";
import { i18n } from "@/i18n";
import { createHistoryStore, type HistoryMessage, type HistoryOperations } from "../store";

export function useHistoryStore(operations: HistoryOperations) {
  const router = useRouter();
  const report = (message: HistoryMessage) => {
    if (message === "unauthorized") router.replace("/login");
    else if (message === "rateLimited") showRateLimited();
    else if (message === "exampleCopy") toast.info(i18n("canvas.history.exampleCopy", "ja"));
    else toast.error(i18n(`canvas.history.${message}`, "ja"));
  };
  // A store keeps the operations it was made with: they must stay valid for its lifetime.
  const [store] = useState(() =>
    createHistoryStore({ operations, confirm, report, navigate: (path) => router.push(path) }),
  );
  return store;
}
