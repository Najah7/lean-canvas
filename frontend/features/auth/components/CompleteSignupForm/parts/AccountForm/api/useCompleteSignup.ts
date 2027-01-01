import { useQueryClient } from "@tanstack/react-query";
import { usePostSignupcomplete } from "@/generated/orval/endpoints/auth/auth";
import type { CompleteSignupValues } from "@/features/auth/models/credentials";
import { SIGNUP_TOKEN_QUERY_KEY } from "@/features/auth/models/signupToken";

export type CompleteSignupFailure = "emailTaken" | "invalidToken" | "rateLimited" | "requestFailed";

type Options = {
  onSuccess: () => void;
  onFailure: (failure: CompleteSignupFailure) => void;
};

export function useCompleteSignup({ onSuccess, onFailure }: Options) {
  const client = useQueryClient();
  const { mutateAsync } = usePostSignupcomplete({
    mutation: {
      onSuccess: () => {
        // The cache outlives the session, so the previous user's data would be shown until it is fetched again.
        // The token is now used up, so fetching its email again would fail while the screen is still shown.
        client.removeQueries({ predicate: ({ queryKey }) => queryKey[0] !== SIGNUP_TOKEN_QUERY_KEY });
        onSuccess();
      },
      onError: (error) => {
        if (error.status === 429) onFailure("rateLimited");
        else if (error.status === 410) onFailure("invalidToken");
        else onFailure(error.status === 409 ? "emailTaken" : "requestFailed");
      },
    },
  });
  return (token: string, { password, displayName }: CompleteSignupValues) =>
    mutateAsync({ data: { token, password, displayName } });
}
