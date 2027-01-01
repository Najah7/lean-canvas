import { usePostSignup } from "@/generated/orval/endpoints/auth/auth";
import type { SignupValues } from "@/features/auth/models/credentials";

export type SignupFailure = "invalidEmail" | "notHuman" | "rateLimited" | "requestFailed";

type Options = {
  onSuccess: (email: string) => void;
  onFailure: (failure: SignupFailure) => void;
};

export function useSignup({ onSuccess, onFailure }: Options) {
  const { mutateAsync } = usePostSignup({
    mutation: {
      onSuccess: (_, { data }) => onSuccess(data.email),
      onError: (error) => {
        if (error.status === 429) onFailure("rateLimited");
        else if (error.status === 403) onFailure("notHuman");
        else onFailure(error.status === 400 ? "invalidEmail" : "requestFailed");
      },
    },
  });
  return ({ email }: SignupValues, turnstileToken: string) => mutateAsync({ data: { email, turnstileToken } });
}
