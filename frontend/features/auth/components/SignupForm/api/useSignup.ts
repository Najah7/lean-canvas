import { useQueryClient } from "@tanstack/react-query";
import { usePostSignup } from "@/generated/orval/endpoints/auth/auth";
import type { SignupValues } from "@/features/auth/models/credentials";

export type SignupFailure = "emailTaken" | "notHuman" | "rateLimited" | "requestFailed";

type Options = {
  onSuccess: () => void;
  onFailure: (failure: SignupFailure) => void;
};

export function useSignup({ onSuccess, onFailure }: Options) {
  const client = useQueryClient();
  const { mutateAsync } = usePostSignup({
    mutation: {
      onSuccess: () => {
        // The cache outlives the session, so the previous user's data would be shown until it is fetched again.
        client.removeQueries();
        onSuccess();
      },
      onError: (error) => {
        if (error.status === 429) onFailure("rateLimited");
        else if (error.status === 403) onFailure("notHuman");
        else onFailure(error.status === 409 ? "emailTaken" : "requestFailed");
      },
    },
  });
  return ({ email, password, displayName }: SignupValues, turnstileToken: string) =>
    mutateAsync({ data: { email, password, displayName, turnstileToken } });
}
