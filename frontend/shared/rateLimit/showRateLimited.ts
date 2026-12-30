import { confirm } from "@/shared/confirm";
import { i18n } from "./i18n";

export function showRateLimited() {
  void confirm({
    title: i18n("ja", "title"),
    body: i18n("ja", "body"),
    yesLabel: i18n("ja", "close"),
    noLabel: null,
  });
}
