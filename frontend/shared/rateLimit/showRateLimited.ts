import { confirm } from "@/shared/confirm";
import { i18n } from "@/i18n";

export function showRateLimited() {
  void confirm({
    title: i18n("common.rateLimit.title", "ja"),
    body: i18n("common.rateLimit.body", "ja"),
    yesLabel: i18n("common.close", "ja"),
    noLabel: null,
  });
}
