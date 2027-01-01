import { useQueryClient } from "@tanstack/react-query";
import { usePostLogin } from "@/generated/orval/endpoints/auth/auth";
import type { LoginValues } from "@/features/auth/models/credentials";

export type LoginFailure = "wrongCredentials" | "notHuman" | "rateLimited" | "requestFailed";

type Options = {
  onSuccess: () => void;
  onFailure: (failure: LoginFailure) => void;
};

export function useLogin({ onSuccess, onFailure }: Options) {
  const client = useQueryClient();
  const { mutateAsync } = usePostLogin({
    mutation: {
      onSuccess: () => {
        // The cache outlives the session, so the previous user's data would be shown until it is fetched again.
        client.removeQueries();
        onSuccess();
      },
      onError: (error) => {
        if (error.status === 429) onFailure("rateLimited");
        else if (error.status === 403) onFailure("notHuman");
        else onFailure(error.status === 401 ? "wrongCredentials" : "requestFailed");
      },
    },
  });
  return (values: LoginValues, turnstileToken: string) => mutateAsync({ data: { ...values, turnstileToken } });
}
