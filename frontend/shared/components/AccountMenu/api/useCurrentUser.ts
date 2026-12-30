import { useGetMe } from "@/generated/orval/endpoints/auth/auth";
import { i18n } from "@/i18n";

export function useCurrentUser() {
  const { data } = useGetMe({ query: { retry: false } });
  // A failure is not reported: the initial is only decoration.
  // Spread splits by code point, so a surrogate pair is not cut in half.
  const [initial = i18n("common.accountMenu.noName", "ja")] = [...(data?.data.displayName ?? "").trim()];
  return { initial };
}
