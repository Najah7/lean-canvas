import { useQueryClient } from "@tanstack/react-query";
import { usePostLogout } from "@/generated/orval/endpoints/auth/auth";

type Options = {
  onSuccess: () => void;
  onFailure: () => void;
};

export function useLogout({ onSuccess, onFailure }: Options) {
  const client = useQueryClient();
  const { mutate } = usePostLogout({
    mutation: {
      onSuccess: () => {
        // The cache outlives the session, and screens decide where to go from it.
        client.removeQueries();
        onSuccess();
      },
      onError: () => onFailure(),
    },
  });
  return () => mutate();
}
