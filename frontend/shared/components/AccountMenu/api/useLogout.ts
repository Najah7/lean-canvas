import { usePostLogout } from "@/generated/orval/endpoints/auth/auth";

type Options = {
  onSuccess: () => void;
  onFailure: () => void;
};

export function useLogout({ onSuccess, onFailure }: Options) {
  const { mutate } = usePostLogout({ mutation: { onSuccess: () => onSuccess(), onError: () => onFailure() } });
  return () => mutate();
}
