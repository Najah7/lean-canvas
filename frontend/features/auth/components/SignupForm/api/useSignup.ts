import { useQueryClient } from "@tanstack/react-query";
import { usePostSignup } from "@/generated/orval/endpoints/auth/auth";
import type { SignupValues } from "@/features/auth/models/credentials";

export type SignupFailure = "emailTaken" | "requestFailed";

type Options = {
  onFailure: (failure: SignupFailure) => void;
};

export function useSignup({ onFailure }: Options) {
  const client = useQueryClient();
  const { mutateAsync } = usePostSignup({
    mutation: {
      onSuccess: () => {
        // The cache outlives the session, so the previous user's data would be shown until it is fetched again.
        client.removeQueries();
      },
      onError: (error) => onFailure(error.status === 409 ? "emailTaken" : "requestFailed"),
    },
  });
  return ({ email, password, displayName }: SignupValues) =>
    mutateAsync({ data: { email, password, displayName } });
}
