import { useGetMe } from "@/generated/orval/endpoints/auth/auth";

export function useSessionCheck(): boolean {
  const { isSuccess } = useGetMe({
    // Kept apart and dropped at once: an old answer would redirect after the session has ended.
    query: { queryKey: ["session-check"], gcTime: 0, retry: false },
  });
  return isSuccess;
}
